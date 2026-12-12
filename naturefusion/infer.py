import argparse
import os
from pathlib import Path


def arguments():
    parser = argparse.ArgumentParser(description='Fuse registered visible and infrared images at native resolution.')
    inputs = parser.add_mutually_exclusive_group(required=True)
    inputs.add_argument('--vi', type=Path, help='Folder of visible images; pairs with same-named files in --ir')
    inputs.add_argument('--manifest', type=Path, help='JSONL file with sample_id, vi_path and ir_path for each image pair')
    parser.add_argument('--ir', type=Path, help='Folder of infrared images')
    parser.add_argument('--model', type=Path, required=True)
    parser.add_argument('--fusion', type=Path, required=True)
    parser.add_argument('--task', type=Path, help='Task adapter for the full model; omit for fusion-only inference')
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--seed', type=int, default=42)
    parser.add_argument('--offload', action='store_true', help='Load the text encoder and transformer in blocks to reduce GPU memory')
    args = parser.parse_args()
    if args.vi is not None and args.ir is None:
        parser.error('--vi requires --ir')
    return args


def load_pipeline(args, device, offload=False):
    import torch
    from diffusers import Flux2KleinPipeline
    from .model import PROMPT, WEIGHT_NAME

    pipe = Flux2KleinPipeline.from_pretrained(args.model, torch_dtype=torch.bfloat16, local_files_only=True)
    adapters = {'fusion': args.fusion}
    if args.task is not None:
        adapters['task'] = args.task
    for name, directory in adapters.items():
        pipe.load_lora_weights(str(directory), weight_name=WEIGHT_NAME, adapter_name=name)
    pipe.set_adapters(list(adapters), adapter_weights=[1.0] * len(adapters))
    pipe.transformer.requires_grad_(False).eval()
    if offload:
        from diffusers.hooks import apply_group_offloading
        apply_group_offloading(pipe.text_encoder, onload_device=device, offload_device=torch.device('cpu'),
                               offload_type='block_level', num_blocks_per_group=4, block_modules=['model'])
    else:
        pipe.text_encoder.to(device)
    prompt = pipe.encode_prompt(prompt=PROMPT, device=device, max_sequence_length=512)
    pipe.text_encoder = None
    torch.cuda.empty_cache()
    if offload:
        pipe.transformer.enable_group_offload(onload_device=device, offload_type='block_level',
                                              num_blocks_per_group=4)
    else:
        pipe.transformer.to(device)
    pipe.vae.to(device)
    return pipe, prompt


def fuse(pipe, prompt, visible, infrared, device, seed):
    import numpy as np
    import torch
    from diffusers.pipelines.flux2.pipeline_flux2_klein import compute_empirical_mu, retrieve_timesteps
    from .model import decode_latents

    width, height = visible.size
    grid = pipe.vae_scale_factor * 2
    if width % grid or height % grid:
        raise ValueError(f'Native width and height must be multiples of {grid}, got {width}x{height}')
    inputs = [pipe.image_processor.preprocess(image, height=height, width=width, resize_mode='default')
              for image in (visible, infrared)]
    generator = torch.Generator(device=device).manual_seed(seed)
    refs, ref_ids = pipe.prepare_image_latents(inputs, 1, generator, device, torch.bfloat16)
    generator.manual_seed(seed)
    latents, ids = pipe.prepare_latents(1, pipe.transformer.config.in_channels // 4, height, width,
                                       prompt[0].dtype, device, generator, None)
    mu = compute_empirical_mu(image_seq_len=latents.shape[1], num_steps=4)
    timesteps, _ = retrieve_timesteps(pipe.scheduler, 4, device, sigmas=np.linspace(1.0, 0.25, 4), mu=mu)
    pipe.scheduler.set_begin_index(0)
    image_ids = torch.cat([ids, ref_ids], dim=1)
    for timestep in timesteps:
        with pipe.transformer.cache_context('cond'):
            output = pipe.transformer(hidden_states=torch.cat([latents, refs], dim=1),
                                      timestep=timestep.expand(1).to(latents.dtype) / 1000, guidance=None,
                                      encoder_hidden_states=prompt[0], txt_ids=prompt[1], img_ids=image_ids,
                                      return_dict=False)[0]
        velocity = output[:, :latents.size(1)].to(latents.dtype)
        latents = pipe.scheduler.step(velocity, timestep, latents, return_dict=False)[0]
    unpacked = pipe._unpack_latents_with_ids(latents, ids, height=height // grid, width=width // grid)
    image = decode_latents(pipe.vae, unpacked)
    return pipe.image_processor.postprocess(image, output_type='pil')[0]


def main():
    args = arguments()
    os.environ.setdefault('PYTORCH_CUDA_ALLOC_CONF', 'expandable_segments:True')
    import torch
    from tqdm import tqdm
    from .data import folder_pairs, read_manifest, read_pair

    if args.manifest:
        root, rows = args.manifest.parent, read_manifest(args.manifest)
    else:
        root, rows = Path(), folder_pairs(args.vi, args.ir)
    args.output.mkdir(parents=True, exist_ok=True)
    device = torch.device('cuda')
    with torch.inference_mode():
        pipe, prompt = load_pipeline(args, device, offload=args.offload)
        for row in tqdm(rows, desc='Fuse image pairs'):
            visible, infrared = read_pair(root, row)
            fused = fuse(pipe, prompt, visible, infrared, device, args.seed)
            fused.save(args.output / f"{row['sample_id']}.png")


if __name__ == '__main__':
    main()

from diffusers import Flux2KleinPipeline


PROMPT = (
    'Image 1 is the exact low-light visible-light scene. Image 2 is a precisely registered infrared '
    'observation of the same scene. Produce a clear and natural RGB visible-light restoration of Image 1. '
    'Preserve the exact camera view, scene layout, people, objects, positions, shapes, poses, text, colors, '
    'perspective, and identity. Improve exposure, denoising, deblurring, and local contrast. Use Image 2 '
    'only as spatial structural evidence that is consistent with Image 1.'
)
WEIGHT_NAME = 'pytorch_lora_weights.safetensors'


def latent_stats(vae, latents):
    mean = vae.bn.running_mean.view(1, -1, 1, 1).to(latents)
    std = (vae.bn.running_var + vae.config.batch_norm_eps).sqrt().view(1, -1, 1, 1).to(latents)
    return mean, std


def decode_latents(vae, latents):
    mean, std = latent_stats(vae, latents)
    raw = Flux2KleinPipeline._unpatchify_latents(latents * std + mean)
    return vae.decode(raw.to(vae.dtype), return_dict=False)[0]

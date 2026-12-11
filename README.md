<h1 align="center">NatureFusion</h1>

<p align="center">
  <strong>Rethinking Infrared and Visible Image Fusion as Natural Complementary Enhancement</strong>
</p>

<p align="center">
  Jianfeng Ding, Linfeng Tang, Hao Zhang, Han Xu, Xunpeng Yi, Yibing Zhang, Meiqi Gong, Zhongyuan Wang, Jiayi Ma
</p>

<p align="center">
  English | <a href="README_zh-CN.md">简体中文</a>
</p>

<p align="center">
  <a href="https://arxiv.org/abs/2611.01607"><img alt="NatureFusion Paper" src="https://img.shields.io/badge/NatureFusion-arXiv-B31B1B?style=for-the-badge&logo=arxiv&logoColor=ffffff"></a>
  <a href="https://jianfeng0369.github.io/NatureFusion/"><img alt="NatureFusion Project Page" src="https://img.shields.io/badge/NatureFusion-Project%20Page-1F6FEB?style=for-the-badge&logo=googlechrome&logoColor=ffffff"></a>
  <a href="https://github.com/jianfeng0369/NatureFusion"><img alt="NatureFusion GitHub" src="https://img.shields.io/badge/NatureFusion-GitHub-181717?style=for-the-badge&logo=github&logoColor=ffffff"></a>
  <br />
  <a href="https://huggingface.co/jianfeng0369/NatureFusion"><img alt="Hugging Face Model" src="https://img.shields.io/badge/Model-Hugging%20Face-FFD21E?style=for-the-badge&logo=huggingface&logoColor=000000"></a>
  <a href="https://huggingface.co/datasets/jianfeng0369/VINCO"><img alt="Hugging Face Dataset" src="https://img.shields.io/badge/Dataset-Hugging%20Face-FFD21E?style=for-the-badge&logo=huggingface&logoColor=000000"></a>
</p>

NatureFusion turns a registered low-light visible image and infrared image into a natural RGB night photograph. Instead of pasting bright thermal patches onto targets, it uses infrared to find pedestrians and renders them with visible colors and textures that match the scene. The results look natural to people and work better with detectors and segmenters pretrained on visible images.

## 📰 News

- 🚀 **2026-12-09**: The [VINCO dataset](https://huggingface.co/datasets/jianfeng0369/VINCO), the [NatureFusion weights](https://huggingface.co/jianfeng0369/NatureFusion) and the inference code have been released. The training code will be released after the paper is accepted.
- 🎉 **2026-11-01**: The NatureFusion preprint is available on [arXiv](https://arxiv.org/abs/2611.01607).

## Motivation

<p align="center">
  <img src="figs/motivation.png" alt="Motivation of NatureFusion" width="95%" />
</p>

<p align="center">
  <sub><em><strong>Figure 1.</strong> (a)–(b) Visible and infrared inputs. (c)–(e) Degradation-aware fusion, task-driven fusion and single-modality enhancement paint the cyclist as a thermal patch or leave it in the dark. (f) NatureFusion renders the cyclist with natural appearance. Gold boxes are person detections of a frozen RetinaNet. (g)–(i) Perceptual quality on M3FD, detection on SMOD and segmentation on MFNet against seven multi-modal fusion methods.</em></sub>
</p>

## Overview

<p align="center">
  <img src="figs/pipeline.png" alt="Overview of NatureFusion" width="95%" />
</p>

<p align="center">
  <sub><em><strong>Figure 2.</strong> Stage I: GPT-Image-2 generates natural fusion demonstrations offline from each visible and infrared pair. Stage II: a fusion adapter learns from these demonstrations on FLUX.2 [klein] Base 9B with conditional flow matching. Stage III: with the fusion adapter frozen, a task adapter is trained under a frozen detector to strengthen the complementary contribution of infrared. At inference, both adapters run on FLUX.2 [klein] 9B (Distilled) in four steps.</em></sub>
</p>

## Results

<p align="center">
  <img src="figs/results.png" alt="Qualitative comparison" width="95%" />
</p>

<p align="center">
  <sub><em><strong>Figure 3.</strong> Qualitative comparison with seven multi-modal fusion methods on SMOD, LLVIP, MFNet and M3FD. Red and blue boxes mark the enlarged target and background regions.</em></sub>
</p>

## Preparation

Clone the repository and run the commands below from its root.

```bash
git clone https://github.com/jianfeng0369/NatureFusion.git
cd NatureFusion
```

Create a Python 3.11 environment and install the dependencies for running fusion and reading VINCO.

```bash
conda create -n naturefusion python=3.11 -y
conda activate naturefusion
pip install torch==2.5.1 torchvision==0.20.1 --index-url https://download.pytorch.org/whl/cu124
pip install -r requirements.txt
```

## Fusion

### Download the inference weights

Accept the FLUX Non-Commercial License on the [Hugging Face model page](https://huggingface.co/jianfeng0369/NatureFusion), then log in with the same account and download the inference weights (about 35 GB).

To use a mirror, run `export HF_ENDPOINT=https://hf-mirror.com` before downloading. Mirror downloads also require an account that has accepted the license on huggingface.co.

```bash
hf auth login
hf download jianfeng0369/NatureFusion --local-dir . \
  --include "weights/klein-distilled/*" --include "weights/fusion/*" --include "weights/task/*"
```

The inference weights are also on [Quark Netdisk](https://pan.quark.cn/s/9e3c8de6c4c7?pwd=VTdp), under the same FLUX Non-Commercial License. After unzipping, place `weights/` in the repository root.

### Fuse image pairs

`examples/` contains two registered pairs from scenes outside the training set. Run the following command to fuse MFNet `00689N` and LLVIP `210033`.

```bash
python -m naturefusion.infer --model weights/klein-distilled --fusion weights/fusion --task weights/task \
  --vi examples/vi --ir examples/ir --output outputs/examples
```

<p align="center">
  <img src="figs/examples.png" alt="NatureFusion results on the example pairs" width="80%" />
</p>

To fuse your own data, put registered pairs with the same file name in two folders and pass them to `--vi` and `--ir`. Width and height must be multiples of 16. Each pair is saved as `<output>/<name>.png` at its original resolution. Inference needs about 22 GB of GPU memory. On GPUs with less memory, add `--offload`, which is slower. Results may vary with the GPU model.

## Dataset

[VINCO](https://huggingface.co/datasets/jianfeng0369/VINCO) (**VI**sible-infrared **N**atural **CO**mplementary enhancement) contains 779 registered visible and infrared image pairs from LLVIP. The training, validation and test splits contain 536, 132 and 111 pairs, respectively, with no scenes shared across splits. Each pair includes LLVIP pedestrian boxes and three reference images generated by GPT-Image-2 from the two inputs.

| Reference | Hugging Face | Task |
| --- | --- | --- |
| Natural fusion | [`natural_fusion/`](https://huggingface.co/datasets/jianfeng0369/VINCO/tree/main/natural_fusion) | Natural complementary enhancement |
| Enhanced infrared | [`enhanced_infrared/`](https://huggingface.co/datasets/jianfeng0369/VINCO/tree/main/enhanced_infrared) | Visible-guided infrared enhancement |
| Conventional fusion | [`conventional_fusion/`](https://huggingface.co/datasets/jianfeng0369/VINCO/tree/main/conventional_fusion) | Conventional infrared and visible image fusion |

**NatureFusion is trained only on the natural fusion references.** In the paper (arXiv v1), VINCO without the other two references is called LLVIP-NCE.

<p align="center">
  <img src="figs/vinco_generation.png" alt="Generation of the three VINCO references" width="95%" />
</p>

<p align="center">
  <sub><em><strong>Figure 4.</strong> Generation of the three VINCO references for sample <code>010416</code>. Each GPT-Image-2 call takes the two images above it. The natural fusion receives the infrared image only inside the LLVIP person boxes, and the conventional fusion is generated from the natural fusion and the enhanced infrared.</em></sub>
</p>

<p align="center">
  <img src="figs/vinco_natural.png" alt="VINCO natural fusion samples" width="80%" />
</p>

<p align="center">
  <sub><em><strong>Figure 5.</strong> VINCO samples <code>010416</code> and <code>150062</code>. The natural fusion shows the pedestrians who are hard to see in the visible image.</em></sub>
</p>

To facilitate research on visible-guided infrared enhancement and conventional infrared and visible image fusion, we additionally provide the enhanced infrared and conventional fusion references. The enhanced infrared keeps the infrared brightness and takes only object boundaries from the visible image. The conventional fusion keeps the background of the natural fusion and shows people with their infrared brightness, for users who prefer the conventional thermal representation.

<p align="center">
  <img src="figs/vinco_supplementary.png" alt="VINCO enhanced infrared and conventional fusion samples" width="80%" />
</p>

<p align="center">
  <sub><em><strong>Figure 6.</strong> Enhanced infrared and conventional fusion for the same samples. The conventional fusion shows people with their thermal appearance.</em></sub>
</p>

### Download

Download the full dataset (5.1 GB) from Hugging Face to `datasets/vinco/`. To use a mirror, run `export HF_ENDPOINT=https://hf-mirror.com` before downloading.

```bash
hf download jianfeng0369/VINCO --repo-type dataset --local-dir datasets/vinco
```

The three references can also be downloaded separately. Each command below excludes the other two references and still fetches the visible and infrared images, person boxes and manifests:

```bash
# Natural fusion (2.5 GB), used to train NatureFusion
hf download jianfeng0369/VINCO --repo-type dataset --local-dir datasets/vinco \
  --exclude "enhanced_infrared/*" --exclude "conventional_fusion/*"
# Enhanced infrared (0.7 GB)
hf download jianfeng0369/VINCO --repo-type dataset --local-dir datasets/vinco \
  --exclude "natural_fusion/*" --exclude "conventional_fusion/*"
# Conventional fusion (2.4 GB)
hf download jianfeng0369/VINCO --repo-type dataset --local-dir datasets/vinco \
  --exclude "natural_fusion/*" --exclude "enhanced_infrared/*"
```

VINCO is also on Quark Netdisk. Each reference needs `vinco_common.zip`, which holds the visible and infrared images, person boxes and manifests. Unzip the files into `datasets/vinco/`:

| File | Contents |
| --- | --- |
| [`vinco_common.zip`](https://pan.quark.cn/s/5205d199ad28?pwd=R4RU) | Visible and infrared images, person boxes, manifests |
| [`natural_fusion.zip`](https://pan.quark.cn/s/e6c939232daa?pwd=wCpK) | Natural fusion |
| [`enhanced_infrared.zip`](https://pan.quark.cn/s/182ef4461764?pwd=NQVW) | Enhanced infrared |
| [`conventional_fusion.zip`](https://pan.quark.cn/s/2544f360adc3?pwd=iNdv) | Conventional fusion |
| [All four ZIPs](https://pan.quark.cn/s/7c4c0871631b?pwd=UR7p) | All of the above |

### Read a sample

The `manifests/` directory contains `train.jsonl`, `val.jsonl` and `test.jsonl`, each with one image pair per line. Paths in each manifest are relative to its directory. The `gt_path` field points to the natural fusion reference. The other two references use the same sample ID.

This example reads the first test pair and its Pascal VOC pedestrian boxes, then prints the sample ID, image sizes and box coordinates `(xmin, ymin, xmax, ymax)`. Set `reference_dir` to the reference you downloaded, choosing from `natural_fusion`, `enhanced_infrared` and `conventional_fusion`.

```python
import json
import xml.etree.ElementTree as ET
from pathlib import Path

from PIL import Image

root = Path("datasets/vinco")
reference_dir = "natural_fusion"
manifest = root / "manifests" / "test.jsonl"
with manifest.open(encoding="utf-8") as rows:
    sample = json.loads(next(rows))

annotation = ET.parse(manifest.parent / sample["label_path"])
boxes = [
    tuple(int(box.findtext(key)) for key in ("xmin", "ymin", "xmax", "ymax"))
    for box in annotation.findall("object/bndbox")
]
target = root / reference_dir / f"{sample['sample_id']}.png"
with (
    Image.open(manifest.parent / sample["vi_path"]) as visible,
    Image.open(manifest.parent / sample["ir_path"]) as infrared,
    Image.open(target) as reference,
):
    print(sample["sample_id"], visible.size, infrared.size, reference.size, boxes)
```

## Training

The training code and the scripts that generate the VINCO references will be released after the paper is accepted.

## Citation

If you find our work useful in your research, or use VINCO, please cite NatureFusion:

```bibtex
@article{ding2026naturefusion,
  title   = {NatureFusion: Rethinking Infrared and Visible Image Fusion as Natural Complementary Enhancement},
  author  = {Ding, Jianfeng and Tang, Linfeng and Zhang, Hao and Xu, Han and Yi, Xunpeng and Zhang, Yibing and Gong, Meiqi and Wang, Zhongyuan and Ma, Jiayi},
  journal = {arXiv preprint arXiv:2611.01607},
  year    = {2026}
}
```

## License

The NatureFusion code is released under the [Apache 2.0 License](LICENSE). The weights are derived from FLUX.2 [klein] and follow the [FLUX Non-Commercial License](https://huggingface.co/black-forest-labs/FLUX.2-klein-9B/blob/main/LICENSE.md). The VINCO natural fusion, enhanced infrared and conventional fusion images are released under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/), and the LLVIP frames and annotations follow the [LLVIP terms](https://github.com/bupt-ai-cz/LLVIP/blob/main/Term%20of%20Use%20and%20License.md). The example images come from LLVIP and [MFNet](https://www.mi.t.u-tokyo.ac.jp/static/projects/mil_multispectral/) and follow their original terms.

## Contact

If you have any questions, please contact <jianfeng0369@gmail.com>.

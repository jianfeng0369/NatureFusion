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
</p>

NatureFusion turns a registered low-light visible image and infrared image into a natural RGB night photograph. Instead of pasting bright thermal patches onto targets, it uses infrared to find pedestrians and renders them with visible colors and textures that match the scene. The results look natural to people and work better with detectors and segmenters pretrained on visible images.

## 📰 News

- 🚀 **2026-12-09**: The inference code and [model weights](https://huggingface.co/jianfeng0369/NatureFusion) are available now. We will release the dataset and training code after the paper is accepted.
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

Create a Python 3.11 environment and install the dependencies for inference.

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

### Fuse image pairs

`examples/` contains two registered pairs from MFNet and LLVIP. Run the following command to fuse both pairs.

```bash
python -m naturefusion.infer --model weights/klein-distilled --fusion weights/fusion --task weights/task \
  --vi examples/vi --ir examples/ir --output outputs/examples
```

<p align="center">
  <img src="figs/examples.png" alt="NatureFusion results on the example pairs" width="80%" />
</p>

To fuse your own data, put registered pairs with the same file name in two folders and pass them to `--vi` and `--ir`. Width and height must be multiples of 16. Each pair is saved as `<output>/<name>.png` at its original resolution. Inference needs about 22 GB of GPU memory. On GPUs with less memory, add `--offload`, which is slower. Results may vary with the GPU model.

## Citation

If you find our work useful in your research, please cite NatureFusion.

```bibtex
@article{ding2026naturefusion,
  title   = {NatureFusion: Rethinking Infrared and Visible Image Fusion as Natural Complementary Enhancement},
  author  = {Ding, Jianfeng and Tang, Linfeng and Zhang, Hao and Xu, Han and Yi, Xunpeng and Zhang, Yibing and Gong, Meiqi and Wang, Zhongyuan and Ma, Jiayi},
  journal = {arXiv preprint arXiv:2611.01607},
  year    = {2026}
}
```

## License

The NatureFusion code is released under the [Apache 2.0 License](LICENSE). The weights are derived from FLUX.2 [klein] and follow the [FLUX Non-Commercial License](https://huggingface.co/black-forest-labs/FLUX.2-klein-9B/blob/main/LICENSE.md). The example images come from [LLVIP](https://github.com/bupt-ai-cz/LLVIP/blob/main/Term%20of%20Use%20and%20License.md) and [MFNet](https://www.mi.t.u-tokyo.ac.jp/static/projects/mil_multispectral/) and follow their original terms.

## Contact

If you have any questions, please contact <jianfeng0369@gmail.com>.

<h1 align="center">NatureFusion</h1>

<p align="center">
  <strong>Rethinking Infrared and Visible Image Fusion as Natural Complementary Enhancement</strong>
</p>

<p align="center">
  Jianfeng Ding, Linfeng Tang, Hao Zhang, Han Xu, Xunpeng Yi, Yibing Zhang, Meiqi Gong, Zhongyuan Wang, Jiayi Ma
</p>

<p align="center">
  <a href="README.md">English</a> | 简体中文
</p>

<p align="center">
  <a href="https://arxiv.org/abs/2611.01607"><img alt="NatureFusion Paper" src="https://img.shields.io/badge/NatureFusion-arXiv-B31B1B?style=for-the-badge&logo=arxiv&logoColor=ffffff"></a>
  <a href="https://jianfeng0369.github.io/NatureFusion/"><img alt="NatureFusion Project Page" src="https://img.shields.io/badge/NatureFusion-Project%20Page-1F6FEB?style=for-the-badge&logo=googlechrome&logoColor=ffffff"></a>
  <a href="https://github.com/jianfeng0369/NatureFusion"><img alt="NatureFusion GitHub" src="https://img.shields.io/badge/NatureFusion-GitHub-181717?style=for-the-badge&logo=github&logoColor=ffffff"></a>
  <br />
  <a href="https://huggingface.co/jianfeng0369/NatureFusion"><img alt="Hugging Face Model" src="https://img.shields.io/badge/Model-Hugging%20Face-FFD21E?style=for-the-badge&logo=huggingface&logoColor=000000"></a>
</p>

NatureFusion 将配准的低光可见光图像与红外图像融合为一张自然的 RGB 夜景照片。它不把红外热辐射亮斑直接叠加到目标上，而是借助红外定位行人，并以与场景协调的可见光颜色和纹理呈现目标。融合结果既符合人眼观感，也更适合在可见光图像上预训练的检测与分割模型。

## 📰 新闻

- 🚀 **2026-12-09**：已公开推理代码和[模型权重](https://huggingface.co/jianfeng0369/NatureFusion)。论文接收后，我们将开源数据集和训练代码。
- 🎉 **2026-11-01**：NatureFusion 预印本已在 [arXiv](https://arxiv.org/abs/2611.01607) 公开。

## 研究动机

<p align="center">
  <img src="figs/motivation.png" alt="NatureFusion 的研究动机" width="95%" />
</p>

<p align="center">
  <sub><em><strong>图 1.</strong> (a)–(b) 可见光与红外输入。(c)–(e) 退化感知融合、任务驱动融合与单模态增强把骑行者呈现为热辐射亮斑，或使其仍隐没在暗处。(f) NatureFusion 以自然外观呈现骑行者。金色框为冻结 RetinaNet 的行人检测结果。(g)–(i) 与 7 种多模态融合方法在 M3FD 感知质量、SMOD 检测和 MFNet 分割上的比较。</em></sub>
</p>

## 方法概览

<p align="center">
  <img src="figs/pipeline.png" alt="NatureFusion 方法概览" width="95%" />
</p>

<p align="center">
  <sub><em><strong>图 2.</strong> 阶段 I：GPT-Image-2 依据每对可见光与红外图像离线生成自然的融合示范。阶段 II：融合适配器在 FLUX.2 [klein] Base 9B 上以条件流匹配从示范中学习。阶段 III：冻结融合适配器，在冻结检测器的监督下训练任务适配器，强化红外的互补贡献。推理时两个适配器加载到 FLUX.2 [klein] 9B（Distilled），四步生成结果。</em></sub>
</p>

## 实验结果

<p align="center">
  <img src="figs/results.png" alt="定性比较" width="95%" />
</p>

<p align="center">
  <sub><em><strong>图 3.</strong> 在 SMOD、LLVIP、MFNet 和 M3FD 上与 7 种多模态融合方法的定性比较。红框和蓝框标示放大的目标与背景区域。</em></sub>
</p>

## 准备工作

克隆仓库，在仓库根目录运行后续命令。

```bash
git clone https://github.com/jianfeng0369/NatureFusion.git
cd NatureFusion
```

创建 Python 3.11 环境，安装推理所需的依赖。

```bash
conda create -n naturefusion python=3.11 -y
conda activate naturefusion
pip install torch==2.5.1 torchvision==0.20.1 --index-url https://download.pytorch.org/whl/cu124
pip install -r requirements.txt
```

## 融合

### 下载推理权重

先在 [Hugging Face 模型页](https://huggingface.co/jianfeng0369/NatureFusion)接受 FLUX 非商业许可证，再用同一账号登录并下载推理权重（约 35 GB）。

如需使用镜像，可在下载前运行 `export HF_ENDPOINT=https://hf-mirror.com`。请先在 huggingface.co 接受许可，再使用已登录的账号通过镜像下载。

```bash
hf auth login
hf download jianfeng0369/NatureFusion --local-dir . \
  --include "weights/klein-distilled/*" --include "weights/fusion/*" --include "weights/task/*"
```

### 融合图像对

运行以下命令，融合 `examples/` 中来自 MFNet 和 LLVIP 的两对配准图像。

```bash
python -m naturefusion.infer --model weights/klein-distilled --fusion weights/fusion --task weights/task \
  --vi examples/vi --ir examples/ir --output outputs/examples
```

<p align="center">
  <img src="figs/examples.png" alt="NatureFusion 在示例图像上的结果" width="80%" />
</p>

融合自己的数据时，把已配准、文件名相同的图像分别放入两个文件夹，传给 `--vi` 和 `--ir`。图像宽高须为 16 的倍数。每对图像以原始分辨率保存为 `<output>/<文件名>.png`。推理约需 22 GB 显存，显存不足时可加 `--offload`，速度会变慢。结果可能随 GPU 型号而变化。

## 引用

如果我们的工作对您的研究有帮助，请引用 NatureFusion。

```bibtex
@article{ding2026naturefusion,
  title   = {NatureFusion: Rethinking Infrared and Visible Image Fusion as Natural Complementary Enhancement},
  author  = {Ding, Jianfeng and Tang, Linfeng and Zhang, Hao and Xu, Han and Yi, Xunpeng and Zhang, Yibing and Gong, Meiqi and Wang, Zhongyuan and Ma, Jiayi},
  journal = {arXiv preprint arXiv:2611.01607},
  year    = {2026}
}
```

## 许可证

NatureFusion 代码以 [Apache 2.0 许可证](LICENSE) 发布。权重基于 FLUX.2 [klein]，遵循 [FLUX 非商业许可证](https://huggingface.co/black-forest-labs/FLUX.2-klein-9B/blob/main/LICENSE.md)。示例图像分别来自 [LLVIP](https://github.com/bupt-ai-cz/LLVIP/blob/main/Term%20of%20Use%20and%20License.md) 和 [MFNet](https://www.mi.t.u-tokyo.ac.jp/static/projects/mil_multispectral/)，遵循其原始条款。

## 联系方式

如有任何问题，请联系 <jianfeng0369@gmail.com>。

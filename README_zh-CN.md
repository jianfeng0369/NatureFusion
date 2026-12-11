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
  <a href="https://huggingface.co/datasets/jianfeng0369/VINCO"><img alt="Hugging Face Dataset" src="https://img.shields.io/badge/Dataset-Hugging%20Face-FFD21E?style=for-the-badge&logo=huggingface&logoColor=000000"></a>
</p>

NatureFusion 将配准的低光可见光图像与红外图像融合为一张自然的 RGB 夜景照片。它不把红外热辐射亮斑直接叠加到目标上，而是借助红外定位行人，并以与场景协调的可见光颜色和纹理呈现目标。融合结果既符合人眼观感，也更适合在可见光图像上预训练的检测与分割模型。

## 📰 新闻

- 🚀 **2026-12-09**：已发布 [VINCO 数据集](https://huggingface.co/datasets/jianfeng0369/VINCO)、[NatureFusion 权重](https://huggingface.co/jianfeng0369/NatureFusion)和推理代码。训练代码将在论文接收后发布。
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

## 数据集

我们发布 **VINCO**（**VI**sible-infrared **N**atural **CO**mplementary enhancement，可见光–红外自然互补增强），它基于 [LLVIP](https://github.com/bupt-ai-cz/LLVIP) 中 779 对配准的可见光与红外图像构建，按场景互不重叠划分为训练 536 个、验证 132 个、测试 111 个。每对图像附带 LLVIP 的行人框，以及由 GPT-Image-2 基于两种模态生成的三种参考图像：

| 参考图像 | Hugging Face | 任务 |
| --- | --- | --- |
| 自然融合 | [`natural_fusion/`](https://huggingface.co/datasets/jianfeng0369/VINCO/tree/main/natural_fusion) | 自然互补增强 |
| 增强红外 | [`enhanced_infrared/`](https://huggingface.co/datasets/jianfeng0369/VINCO/tree/main/enhanced_infrared) | 可见光引导的红外增强 |
| 传统融合 | [`conventional_fusion/`](https://huggingface.co/datasets/jianfeng0369/VINCO/tree/main/conventional_fusion) | 传统红外与可见光图像融合 |

**NatureFusion 只用自然融合图像训练**。论文（arXiv v1）中的 LLVIP-NCE，即不含另外两种参考图像的 VINCO。

<p align="center">
  <img src="figs/vinco_generation.png" alt="VINCO 三种参考图像的生成过程" width="95%" />
</p>

<p align="center">
  <sub><em><strong>图 4.</strong> VINCO 样本 <code>010416</code> 三种参考图像的生成过程。每次 GPT-Image-2 调用以其上方的两张图像为输入。生成自然融合图像时，红外图像只保留 LLVIP 行人框内的部分；传统融合图像由自然融合图像和增强红外图像生成。</em></sub>
</p>

<p align="center">
  <img src="figs/vinco_natural.png" alt="VINCO 自然融合样例" width="80%" />
</p>

<p align="center">
  <sub><em><strong>图 5.</strong> VINCO 样本 <code>010416</code> 和 <code>150062</code>。在可见光中难以看清的行人，在自然融合图像中清晰可辨。</em></sub>
</p>

为推动可见光引导的红外增强和传统红外与可见光图像融合方向的研究，我们特地补充了增强红外和传统融合两种参考图像。增强红外图像保留红外亮度，只从可见光图像中获取物体边界。传统融合图像保留自然融合图像的背景，行人呈现红外亮度，供更习惯传统热红外表达的用户使用。

<p align="center">
  <img src="figs/vinco_supplementary.png" alt="VINCO 增强红外与传统融合样例" width="80%" />
</p>

<p align="center">
  <sub><em><strong>图 6.</strong> 同一组样本的增强红外图像与传统融合图像。传统融合图像中的人物呈现红外外观。</em></sub>
</p>

## 准备工作

1. 克隆仓库：

```bash
git clone https://github.com/jianfeng0369/NatureFusion.git
cd NatureFusion
```

2. 创建 Python 3.11 环境并安装依赖：

```bash
conda create -n naturefusion python=3.11 -y
conda activate naturefusion
pip install torch==2.5.1 torchvision==0.20.1 --index-url https://download.pytorch.org/whl/cu124
pip install -r requirements.txt
```

3. 下载权重。模型仓库需先在页面上同意 FLUX 非商业许可证，再运行 `hf auth login` 登录。访问 huggingface.co 较慢时，可在下载前运行 `export HF_ENDPOINT=https://hf-mirror.com`。许可证只能在 huggingface.co 页面上同意，通过镜像下载同样需要先 `hf auth login`。推理权重约占 35 GB 磁盘空间：

```bash
hf download jianfeng0369/NatureFusion --local-dir . \
  --include "weights/klein-distilled/*" --include "weights/fusion/*" --include "weights/task/*"
```

推理权重也可以从[夸克网盘](https://pan.quark.cn/s/9e3c8de6c4c7?pwd=VTdp)下载，同样遵循 FLUX 非商业许可证。解压后把 `weights/` 放在仓库根目录。

4. 如需在 VINCO 上测试，下载数据集（5.1 GB）：

```bash
hf download jianfeng0369/VINCO --repo-type dataset --local-dir datasets/vinco
```

三种参考图像也可以分开下载。下面每条命令排除另外两种参考图像，可见光与红外图像、行人框和清单会一并下载：

```bash
# 自然融合（2.5 GB），NatureFusion 的训练数据
hf download jianfeng0369/VINCO --repo-type dataset --local-dir datasets/vinco \
  --exclude "enhanced_infrared/*" --exclude "conventional_fusion/*"
# 增强红外（0.7 GB）
hf download jianfeng0369/VINCO --repo-type dataset --local-dir datasets/vinco \
  --exclude "natural_fusion/*" --exclude "conventional_fusion/*"
# 传统融合（2.4 GB）
hf download jianfeng0369/VINCO --repo-type dataset --local-dir datasets/vinco \
  --exclude "natural_fusion/*" --exclude "enhanced_infrared/*"
```

VINCO 也可以从夸克网盘下载。每种参考图像都要配合 `vinco_common.zip` 使用，其中包含可见光与红外图像、行人框和清单。把文件解压到 `datasets/vinco/`：

| 文件 | 内容 |
| --- | --- |
| [`vinco_common.zip`](https://pan.quark.cn/s/5205d199ad28?pwd=R4RU) | 可见光与红外图像、行人框、清单 |
| [`natural_fusion.zip`](https://pan.quark.cn/s/e6c939232daa?pwd=wCpK) | 自然融合图像 |
| [`enhanced_infrared.zip`](https://pan.quark.cn/s/182ef4461764?pwd=NQVW) | 增强红外图像 |
| [`conventional_fusion.zip`](https://pan.quark.cn/s/2544f360adc3?pwd=iNdv) | 传统融合图像 |
| [四个 ZIP 合集](https://pan.quark.cn/s/7c4c0871631b?pwd=UR7p) | 以上全部 |

## 融合

以下命令均在仓库根目录运行。`examples/` 提供两对配准图像，均来自 NatureFusion 训练时从未见过的场景：MFNet `00689N` 和 LLVIP `210033`。

```bash
python -m naturefusion.infer --model weights/klein-distilled --fusion weights/fusion --task weights/task \
  --vi examples/vi --ir examples/ir --output outputs/examples
```

<p align="center">
  <img src="figs/examples.png" alt="NatureFusion 在示例图像上的结果" width="80%" />
</p>

融合自己的数据时，把已配准、文件名相同的图像分别放入两个文件夹，传给 `--vi` 和 `--ir`。图像宽高须为 16 的倍数。如需运行 VINCO 测试集的 111 对图像，把 `--vi` 和 `--ir` 换成 `--manifest datasets/vinco/manifests/test.jsonl`。每对图像以原始分辨率保存为 `<output>/<文件名>.png`。推理约需 22 GB 显存，显存不足时可加 `--offload`，速度会变慢。结果可能随 GPU 型号而变化。

## 训练

训练代码和生成 VINCO 参考图像的脚本将在论文接收后发布。

## 引用

如果我们的工作对您的研究有帮助，或您使用了 VINCO，请引用 NatureFusion：

```bibtex
@article{ding2026naturefusion,
  title   = {NatureFusion: Rethinking Infrared and Visible Image Fusion as Natural Complementary Enhancement},
  author  = {Ding, Jianfeng and Tang, Linfeng and Zhang, Hao and Xu, Han and Yi, Xunpeng and Zhang, Yibing and Gong, Meiqi and Wang, Zhongyuan and Ma, Jiayi},
  journal = {arXiv preprint arXiv:2611.01607},
  year    = {2026}
}
```

## 许可证

NatureFusion 代码以 [Apache 2.0 许可证](LICENSE) 发布。权重基于 FLUX.2 [klein]，遵循 [FLUX 非商业许可证](https://huggingface.co/black-forest-labs/FLUX.2-klein-9B/blob/main/LICENSE.md)。VINCO 的自然融合、增强红外和传统融合图像以 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans) 发布，LLVIP 原始图像和标注遵循 [LLVIP 使用条款](https://github.com/bupt-ai-cz/LLVIP/blob/main/Term%20of%20Use%20and%20License.md)。示例图像分别来自 [LLVIP](https://github.com/bupt-ai-cz/LLVIP) 和 [MFNet](https://www.mi.t.u-tokyo.ac.jp/static/projects/mil_multispectral/)，遵循其原始条款。

## 联系方式

如有任何问题，请联系 <jianfeng0369@gmail.com>。

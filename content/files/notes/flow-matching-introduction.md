# Flow Matching 入门

## 引言

Flow Matching（FM，流匹配）是近年来在深度概率机器学习领域迅速流行起来的一种生成建模范式。它结合了**连续归一化流**（Continuous Normalising Flows，CNF）与**扩散模型**（Diffusion Models，DM）各自的特点，同时缓解了这两类方法的关键问题。本文从基础出发，介绍 FM 模型的主要思想与独特性质。

### 生成建模

假设我们有来自某个感兴趣的分布 $q_1(x)$ 的样本 $x_1, x_2, \ldots, x_n$，但并不知道 $q_1$ 的密度函数。我们希望利用这些样本学习一个逼近 $q_1$ 的概率模型，尤其是希望能够高效地生成新的、近似服从 $q_1$ 的样本。这个任务就是**生成建模**。

过去十年里，生成建模方法取得的进展堪称革命性。2012 年，当时领先的受限玻尔兹曼机还只是“勉强能生成 MNIST 数字”；今天，最先进的方法已经能够生成高质量的图像、音频和语言，也能对复杂的生物系统与物理系统建模。如今，这些方法正进一步走向视频生成。

*图 1：RFDiffusion 生成的蛋白质（Watson 等，2023）。*

*图 2：DALL·E 3 生成的图像（Betker 等，2023）。*

### 文章结构

从本质上说，流匹配模型与（连续）归一化流关系最为密切。因此，本文先简要回顾 CNF 的核心概念，再讨论 CNF 的困难，以及 FM 如何解决这些问题。

## 归一化流

设 $\phi:\mathbb{R}^d\to\mathbb{R}^d$ 是连续可微函数，并且具有连续可微的逆 $\phi^{-1}:\mathbb{R}^d\to\mathbb{R}^d$。设 $q_0(x)$ 是 $\mathbb{R}^d$ 上的一个密度，$p_1(\cdot)$ 由如下采样过程诱导：

$$
x\sim q_0,\qquad y=\phi(x),
$$

也就是把 $q_0$ 的样本通过映射 $\phi$ 做变换。利用换元公式，可以计算 $p_1$ 的密度：

$$
\begin{aligned}
p_1(y) &= q_0\bigl(\phi^{-1}(y)\bigr)\left|\det\left[\frac{\partial\phi^{-1}}{\partial y}(y)\right]\right| \\
&= \frac{q_0(x)}{\left|\det\left[\frac{\partial\phi}{\partial x}(x)\right]\right|}, \qquad x=\phi^{-1}(y)
\end{aligned}
$$

最后一个等号用到 $\phi\circ\phi^{-1}=\mathrm{Id}$ 以及链式法则。$\frac{\partial\phi^{-1}}{\partial y}$ 是逆映射的雅可比矩阵，大小为 $d\times d$，其元素为 $J_{ij}=\frac{\partial\phi_i^{-1}}{\partial x_j}$。根据具体任务（似然评估或采样），可以选用上面两种等价写法中的一种（Friedman，1987；Chen 与 Gopinath，2000）。

**例：一维高斯变量经线性映射变换**

设 $\phi$ 是线性函数

$$
\phi(x)=ax+b,
$$

其中 $a,b\in\mathbb{R}$ 为标量；设 $p$ 为均值 $\mu$、方差 $\sigma^2$ 的高斯分布，即 $p=\mathcal{N}(\mu,\sigma^2)$。由高斯分布的线性性质可知，诱导出的 $q$ 仍是高斯分布，均值为 $a\mu+b$，方差为 $a^2\sigma^2$：$q=\mathcal{N}(a\mu+b,a^2\sigma^2)$。下面我们通过换元公式验证能得到同样的结果。逆映射为

$$
\phi^{-1}(y)=\frac{y-b}{a},
$$

对 $y$ 的导数为 $1/a$（标量情形）。因此

$$
\begin{aligned}
q(y) &= p\left(\frac{y-b}{a}\right)\frac{1}{a} \\
&= \mathcal{N}\left(\frac{y-b}{a};\mu,\sigma^2\right)\frac{1}{a} \\
&= \frac{1}{\sqrt{2\pi(a\sigma)^2}}\exp\left(-\frac{1}{a^2}\frac{(y-(a\mu+b))^2}{2\sigma^2}\right) \\
&= \mathcal{N}(y;a\mu+b,a^2\sigma^2).
\end{aligned}
$$

可见换元公式确实给出了线性映射下高斯变量的密度。为了简化记号，我们常用“推前”（push-forward）算子 $[\phi]_\#$ 表示对输入密度施加可逆映射 $\phi$ 后得到的密度变化，即

$$
q(y) = ([\phi]_\# p)(y) = p\bigl(\phi^{-1}(y)\bigr)\left|\det\left[\frac{\partial\phi^{-1}}{\partial y}(y)\right]\right|.
$$

若取 $a=1$、$b=\mu$，得到的就是 $\mathcal{N}(\mu,1)$。

*图 3：三个样本 $x_0\sim p_0=\mathcal{N}(0,1)$ 沿 $\phi_t(x_0)$ 的演化，颜色表示 $p_0(x_0)$。*

通过变换 $\phi$ 把基分布 $q_0$ 变成另一个分布 $p_1$ 固然有趣，但直接将其用于生成建模仍有局限。生成建模的目标是仅凭已有样本来近似一个分布，因此需要变换 $\phi$ 把“简单”分布（例如 $\mathcal{N}(0,I)$）的样本映射到近似的数据分布。可是像上例这样的线性变换无法处理数据分布高度非高斯的特性。于是我们引入神经网络作为灵活的变换 $\phi_\theta$，关键任务也随之变成优化网络参数 $\theta$。

### 用最大似然学习流参数

记由流 $\phi_\theta$ 诱导的参数化密度为 $p_1 \triangleq [\phi_\theta]_\# p_0$。学习参数 $\theta\in\Theta$ 的一个自然优化目标是最大化数据在模型下的概率：

$$
\arg\max_\theta\ \mathbb{E}_{x\sim\mathcal{D}}\bigl[\log p_1(x)\bigr].
$$

把 $\phi_\theta$ 参数化为深度神经网络会带来几个约束：

- 如何保证**可逆性**？
- 如何计算它的**逆**？
- 如何高效计算**雅可比行列式**？

因此，设计流 $\phi$ 时需要在表达能力（进而影响概率模型的表达能力）与上述可计算性之间做权衡，使流能够被高效训练。

### 残差流

一般情形下，计算雅可比行列式非常昂贵（在流中需要做 $d$ 次自动微分），因此我们给 $\phi$ 施加结构约束。**满秩残差流**（full-rank residual flow；Behrmann 等，2019；Chen 等，2010）是一类有代表性的折中方案，兼顾表达能力与高效的行列式计算。其形式为

$$
\phi_k(x) = x + \delta\, u_k(x), \tag{8}
$$

并且可以得到对数似然的一个无偏估计。与自回归流（Huang 等，2018；Larochelle 与 Murray，2011；Papamakarios 等，2017）以及低秩残差流（Van Den Berg 等，2018）不同，式 (8) 的更新具有**满秩**雅可比矩阵，通常意味着更强的变换能力。

*图 4：不同归一化流的雅可比结构。*

残差流也可以复合，从而得到新的流：

$$
\phi = \phi_K\circ\cdots\circ\phi_2\circ\phi_1.
$$

这是构造更强表达能力流的有效方式。复合流的对数似然等于各层贡献之和：

$$
\log q(y) = \log p\bigl(\phi^{-1}(y)\bigr) + \sum_{k=1}^K \log\left|\det\left[\frac{\partial\phi_k^{-1}}{\partial x_{k+1}}(x_{k+1})\right]\right|,
$$

其中 $x_k = \phi_K^{-1}\circ\cdots\circ\phi_k^{-1}(y)$。

### 连续时间极限

前面提到，残差流是形如 $\phi(x)=x+\delta\,u(x)$ 的变换，其中 $\delta>0$，$u$ 为利普希茨残差连接。稍作改写可得

$$
\frac{\phi(x)-x}{\delta} = u(x),
$$

这已经非常像导数的定义了。事实上，令 $\delta=1/K$，并在一定条件下取极限 $K\to\infty$，残差流的复合 $\phi_K\circ\cdots\circ\phi_2\circ\phi_1$ 就由一个常微分方程（ODE）给出：

$$
\frac{dx_t}{dt} = \lim_{\delta\to 0}\frac{x_{t+\delta}-x_t}{\delta} = u_t(x_t).
$$

ODE 的**流** $\phi_t:[0,1]\times\mathbb{R}^d\to\mathbb{R}^d$ 定义为满足

$$
\frac{d\phi_t}{dt} = u_t\bigl(\phi_t(x_0)\bigr)
$$

的映射。也就是说，$\phi_t$ 把初始条件 $x_0$ 映到 ODE 在时刻 $t$ 的解：

$$
x_t \triangleq \phi_t(x_0) = x_0 + \int_0^t u_s(x_s)\,\mathrm{d}s.
$$

#### 连续变量替换

到这里我们只定义了映射 $\phi_t(x)$；要让它成为有用的归一化流，还需要计算雅可比矩阵行列式的对数绝对值。可以证明，由 $\phi_t$（等价地，由 $u_t$）诱导的密度满足

$$
\frac{\partial p_t(x_t)}{\partial t} = -\bigl(\nabla\cdot(u_t p_t)\bigr)(x_t).
$$

这就是**输运方程**（transport equation），$p_t$ 称为由 $u_t$ 诱导的概率路径。

由于 $x_t$ 本身也依赖于 $t$，在取**全导数**并对数空间中展开后，有

$$
\frac{\mathrm{d}}{\mathrm{d}t}\log p_t(x_t) = -(\nabla\cdot u_t)(x_t),
$$

从而

$$
\log p_t(x) = \log p_0(x_0) - \int_0^t (\nabla\cdot u_s)(x_s)\,\mathrm{d}s.
$$

因此，用神经网络参数化向量场 $u_\theta:\mathbb{R}_+\times\mathbb{R}^d\to\mathbb{R}^d$，就诱导出参数化的对数密度

$$
\log p_\theta(x) \triangleq \log p_1(x) = \log p_0(x_0) - \int_0^1 (\nabla\cdot u_\theta)(x_t)\,\mathrm{d}t.
$$

实际操作中，可以联合求解 $x_t$ 与 $\log p_t$ 的时间演化：

$$
\frac{\mathrm{d}}{\mathrm{d}t}\begin{pmatrix} x_t \\ \log p_t(x_t)\end{pmatrix} = \begin{pmatrix} u_\theta(t,x_t) \\ -\operatorname{div} u_\theta(t,x_t)\end{pmatrix},
$$

也可以只求解 $x_t$，再用数值积分估计 $\log p_t(x_t)$。把这样的（联合）向量场交给带自适应步长的 ODE 求解器，就能同时控制样本 $x_t$ 与 $\log p_t(x)$ 的误差。

有人可能会问：既然已经有离散残差流，为什么还要费劲引入**时间连续**的流？好处至少有两点。第一，CNF 可以看作自动选择残差层数 $K$ 的办法：在时间连续框架下，只需给定误差阈值 $\epsilon$，自适应求解器就会给出离散步长 $\delta$，相当于 $K=1/\delta$ 步。若使用显式一阶求解器，每一步形如 $x\leftarrow x+\delta u_\theta(t_k,x)$，与残差流类似；不同之处在于，残差连接参数 $\theta$ 在各离散步之间是**共享**的，因为 $u_\theta$ 对 $t$ 做了摊销，而不是每一层都用一组独立的 $\theta_k$。第二，残差流训练时必须保证 $u_\theta$ 具有 $1/\delta$-利普希茨性，否则得到的流不可逆，不再构成有效的归一化流；对 CNF，我们仍要求向量场 $u_\theta(t,x)$ 关于 $x$ 利普希茨，但**不必**关心这个利普希茨常数的具体取值，这在神经网络架构上显然容易满足和实现得多。

理解了 CNF 的妙处后，下面看一个简单例子。

**例：一维高斯到高斯**

回到之前把一维高斯映射到另一个均值不同的高斯的例子。此前我们构造的是连接两个高斯的“一步到位”（离散）流；现在要构造一个**时间连续**的流 $\phi_t$，它对应向量场 $u_t$ 对时间的积分。设

$$
p_0 = \mathcal{N}(0,1),\qquad p_1 = \mathcal{N}(\mu,1).
$$

很容易看出，可以用简单的线性变换在这两个分布之间连续过渡：

$$
\phi_t(x_0) = x_0 + \mu t.
$$

*图 5：若干样本 $x_0\sim p_0=\mathcal{N}(0,1)$ 对应的 $\phi_t(x_0)$，颜色表示 $p_0(x_0)$。*

由线性性，每个边缘分布 $p_t$ 都是高斯分布，且

$$
\mathbb{E}_{p_0}[\phi_t(x_0)] = \mu t,
$$

特别地 $\mathbb{E}_{p_0}[\phi_1(x_0)] = \mu = \mathbb{E}_{p_1}[x_1]$；类似地，

$$
\operatorname{Var}_{p_0}[\phi_t(x_0)] = 1 \implies \operatorname{Var}_{p_0}[\phi_1(x_0)] = 1 = \operatorname{Var}_{p_1}[x_1].
$$

因此 $p_t=\mathcal{N}(\mu t,1)$ 是一条连接 $p_0$ 与 $p_1$ 的概率路径。

*图 6：从 $p_0=\mathcal{N}(0,1)$ 到 $p_1=\mathcal{N}(\mu,1)$ 的概率路径 $p_t=\mathcal{N}(\mu t,1)$。*

接下来确定此时的向量场 $u_t(x)$。如前所述，$u(t,x)$ 应满足

$$
\frac{\mathrm{d}\phi_t}{\mathrm{d}t}(x_0) = u_t\bigl(\phi_t(x_0)\bigr).
$$

把已指定的 $\phi_t$ 代入左端：

$$
\frac{\mathrm{d}\phi_t}{\mathrm{d}t}(x_0) = \frac{\mathrm{d}}{\mathrm{d}t}(x_0+\mu t) = \mu,
$$

从而

$$
\mu = u_t(x_0+\mu t).
$$

上式需要对所有 $t\in[0,1]$ 成立，因此容易看出一个解是常向量场

$$
u_t(x) = \mu.
$$

当然也可以反过来：先定义使 $p_0$ 与 $p_1$ 相互连接的 $u_t$，再通过求解 ODE 得到相应的 $\phi_t$。

### 训练 CNF

与一般流一样，CNF 可以用最大对数似然训练：

$$
\mathcal{L}(\theta) = \mathbb{E}_{x\sim q_1}\bigl[\log p_1(x)\bigr],
$$

其中期望对数据分布取，$p_1$ 是参数化分布。这需要同时积分样本 $x_t$ 与对数似然 $\log p_t$ 的时间演化，而两者都是参数化向量场 $u_\theta(t,x)$ 的函数。由此带来两个问题：

- 训练时需要昂贵的数值 ODE 模拟；
- 需要在高维情形下表现良好的散度估计器（例如 Skilling–Hutchinson 迹估计器：$\operatorname{Tr}(A)=\mathbb{E}[v^\top A v]$，其中 $v$ 各向同性且零均值，$\operatorname{div} u_t(x)$ 可用蒙特卡洛方法估计，被积函数由前向或反向自动微分计算）。

CNF 参数化了一大类流，因此表达能力很强；但每次迭代都要积分 ODE，训练可能**极其**缓慢。于是自然会问：是否存在一种“无模拟”（simulation-free）的训练方法，完全不需要积分？

## Flow Matching

这正是 Flow Matching 登场的地方。Flow matching 是一种无模拟地训练 CNF 的方法：直接对参数化向量场 $u_\theta$ 构造回归目标：

$$
\mathcal{L}_{\mathrm{FM}}(\theta) = \mathbb{E}_{t\sim\mathcal{U}[0,1]}\ \mathbb{E}_{x\sim p_t}\Bigl[\bigl\|u_\theta(t,x)-u(t,x)\bigr\|^2\Bigr].
$$

这里 $u(t,x)$ 是诱导**概率路径**（或桥）$p_t$ 的向量场，$p_t$ 将参考分布 $p_0$ 插值到 $p_1$：

$$
\log p_1(x) = \log p_0 - \int_0^1 (\nabla\cdot u_t)(x_t)\,\mathrm{d}t.
$$

用一句话说：就是对所有 $t\in[0,1]$ 回归 $u_t(x)$。

当然，这样做需要事先知道一个**有效**的 $u(t,x)$；可如果已经知道 $u_t$，又何必再学习逼近 $u_\theta(t,x)$ 呢？下一节会看到，可以利用这种形式为 $u_\theta(t,x)$ 构造有用的训练目标，而不必显式算出 $u(t,x)$。这就是**条件流匹配**（Conditional Flow Matching，CFM）的作用。

### 向量场不唯一

之所以强调 $u_t$ 必须“有效”，是因为向量场 $u_t$ 并不唯一：存在许多不同的 $u_t$ 都能诱导出 $p_0\overset{\phi}{\longleftrightarrow}p_1$ 的映射，如图 7 所示。后文会看到，实际训练时必须选定某个特定的目标 $u_t$，不同选择会带来实际影响。

*图 7：端点边缘分布相同、内部路径不同的若干插值。*

### 条件流

先回顾输运方程把向量场 $u_t$ 与概率路径 $p_t$ 的时间演化联系起来：

$$
\frac{\partial p_t(x)}{\partial t} = -\nabla\cdot\bigl(u_t(x)p_t(x)\bigr).
$$

因此，构造 $p_t$ 与构造 $u_t$ 是等价的。一个关键想法（Lipman 等，2023；Albergo 与 Vanden-Eijnden，2022）是把概率路径写成含隐变量 $z$ 的联合分布的边缘化：

$$
p_t(x_t) = \int p(z)\,p_{t\mid z}(x_t\mid z)\,\mathrm{d}z.
$$

其中 $p_{t\mid z}(x_t\mid z)$ 是**条件概率路径**，在 $t=0$ 与 $t=1$ 满足适当边界条件，以保证 $p_t$ 在 $q_0$ 与 $q_1$ 之间有效插值。此外，与边缘分布 $p_t$ 不同，条件分布 $p_{t\mid 1}$ 往往有闭式表达。由于我们可以直接获取数据样本 $x_1\sim q_1$，很自然地以 $z=x_1$ 为条件，得到边缘概率路径

$$
p_t(x_t) = \int q_1(x_1)\,p_{t\mid 1}(x_t\mid x_1)\,\mathrm{d}x_1.
$$

此时条件概率路径需要满足边界条件

$$
p_0(x\mid x_1)=p_0,\qquad p_1(x\mid x_1)=\mathcal{N}(x;x_1,\sigma_{\min}^2 I)\xrightarrow[\sigma_{\min}\to 0]{}\delta_{x_1}(x),
$$

其中 $\sigma_{\min}>0$ 很小；参考分布 $p_0$ 可以任选，通常是像 $p_0(x)=\mathcal{N}(x;0,I)$ 这样的“简单”分布，如图 8 所示。

*图 8：两个一元高斯对应的两条条件流 $\phi_t(x\mid x_1)$。*

条件概率路径也满足带**条件向量场** $u_t(x\mid x_1)$ 的输运方程：

$$
\frac{\partial p_t(x\mid x_1)}{\partial t} = -\nabla\cdot\bigl(u_t(x\mid x_1)\,p_t(x\mid x_1)\bigr).
$$

Lipman 等（2023）注意到，这个**条件**向量场 $u_t(x\mid x_1)$ 可以通过后验分布表达出我们真正关心的**边缘**向量场 $u_t(x)$，从而提出条件流匹配：

$$
u_t(x) = \mathbb{E}_{x_1\sim p_{1\mid t}}\bigl[u_t(x\mid x_1)\bigr] = \int u_t(x\mid x_1)\frac{p_t(x\mid x_1)q_1(x_1)}{p_t(x)}\,\mathrm{d}x_1.
$$

要验证这个 $u_t$ 确实就是生成边缘概率路径 $p_t$ 的向量场，只需证明它满足输运方程：

$$
\frac{\partial p_t(x)}{\partial t} = -\nabla\cdot\bigl(u_t(x)p_t(x)\bigr).
$$

把左端展开，有

$$
\begin{aligned}
\frac{\partial p_t(x)}{\partial t}
&= \frac{\partial}{\partial t}\int p_t(x\mid x_1)q_1(x_1)\,\mathrm{d}x_1 \\
&= \int \frac{\partial}{\partial t}\bigl(p_t(x\mid x_1)\bigr)q_1(x_1)\,\mathrm{d}x_1 \\
&= -\int \nabla\cdot\bigl(u_t(x\mid x_1)p_t(x\mid x_1)\bigr)q_1(x_1)\,\mathrm{d}x_1 \\
&= -\nabla\cdot\int u_t(x\mid x_1)p_t(x\mid x_1)q_1(x_1)\,\mathrm{d}x_1 \\
&= -\nabla\cdot\left(\int u_t(x\mid x_1)\frac{p_t(x\mid x_1)q_1(x_1)}{p_t(x)}\,\mathrm{d}x_1\right)p_t(x) \\
&= -\nabla\cdot\bigl(u_t(x)p_t(x)\bigr).
\end{aligned}
$$

其中第三个等号用了条件输运方程，最后一步用了 $u_t(x)$ 的后验期望表达式。图 9 与图 10 分别展示 $\phi_t(x_0)$、$\phi_t(x_0\mid x_1)$ 及其诱导密度之间的关系，以及 $u_t(x_0)$、$u_t(x_0\mid x_1)$ 及其诱导密度之间的关系。注意，从条件到边缘时两者的操作并不相同：对向量场是取**期望**，$u_t(x\mid x_1)\to u_t(x)$；对流则是**求解与边缘化的组合**，$\phi_t(x_0\mid x_1)\to\phi_t(x_0)$。

*图 9：路径 $\phi_t(x_0)$、$\phi_t(x_0\mid x_1)$ 及其诱导的边缘密度与条件密度之间的关系示意。*

*图 10：向量场 $u_t(x_0)$、$u_t(x_0\mid x_1)$ 及其诱导的边缘密度与条件密度之间的关系示意。*

**二维高斯到高斯的条件流**

下面通过一个具体场景直观理解 CFM 以及 $u_t(x)$ 与 $u_t(x\mid x_1)$ 的关系。设

$$
\begin{aligned}
p_0 &= \mathcal{N}([-\mu,0],I),\qquad p_1 = \mathcal{N}([+\mu,0],I), \\
\phi_t(x_0\mid x_1) &= (1-t)x_0 + tx_1,
\end{aligned} \tag{G-to-G}
$$

除非另有说明，取 $\mu=10$。这实际上是用简单的时间线性映射把一个高斯变换成另一个高斯。

*图 11：式 (G-to-G) 在 $\mu=10$ 时的条件路径 $\phi_t(x_0\mid x_1)$。*

我们最终关心的是对于 $p_0$ 下概率较大的初始点 $x_0$ 学习**边缘**路径 $\phi_t(x_0)$，然后用它们生成样本 $x_1=\phi_1(x_0)$。在这个简单例子里，对应条件路径 $\phi_t(x_0\mid x_1)$ 的边缘路径 $\phi_t(x_0)$ 有闭式解。

*图 12：式 (G-to-G) 在 $\mu=10$ 时的边缘路径 $\phi_t(x_0)$。*

现在从 $p_0$ 中随机取一个初始点 $x_0$，沿路径 $\phi_t(x_0)$ 比较不同 $t$ 时 $u_t(\phi_t(x_0))$ 的蒙特卡洛估计：

$$
\begin{aligned}
u_t\bigl(\phi_t(x_0)\bigr) &= \mathbb{E}_{p_{1\mid t}}\bigl[u_t\bigl(\phi_t(x_0)\mid x_1\bigr)\bigr] \\
&\approx \frac{1}{n}\sum_{i=1}^n u_t\bigl(\phi_t(x_0)\mid x_1^{(i)}\bigr),\qquad x_1^{(i)}\sim p_{1\mid t}\bigl(x_1\mid \phi_t(x_0)\bigr).
\end{aligned}
$$

实际中我们无法得到后验 $p_{1\mid t}(x_1\mid x_t)$，但这个例子里所有量都有闭式表达（Albergo 与 Vanden-Eijnden，2022），因此可以把边缘向量场 $u_t(\phi_t(x_0))$ 与各个“数据”样本 $x_1^{(i)}$ 对应的条件向量场 $u_t(\phi_t(x_0)\mid x_1^{(i)})$ 都画出来比较，结果见下图。

*图 13：样本 $x_1\sim p_1$ 对应的边缘向量场 $u_t(x)$ 与条件向量场 $u_t(x\mid x_1)$。这里 $p_0=p_1=\mathcal{N}(0,1)$，两条轨迹沿边缘向量场 $u_t(x)$ 运动；样本 $x_1$ 的透明度由重要性权重 $p_t(x\mid x_1)/p_t(x)$ 给出。*

从图中可以立即看到：当 $t$ 很小（接近 0）时，后验 $p_{1\mid t}(x_1\mid x_t)$ 相当分散，因此求边缘 $u_t$ 时相当于对许多同样可能的数据样本 $x_1$ 做平均；而当 $t$ 增大、接近 1 时，$p_{1\mid t}(x_1\mid x_t)$ 会集中到少数样本 $x_1$ 上。

更重要的是，利用条件向量场表达式，可以把原始的 FM 损失

$$
\mathcal{L}_{\mathrm{FM}}(\theta) = \mathbb{E}_{t\sim\mathcal{U}[0,1],\,x\sim p_t}\Bigl[\bigl\|u_\theta(t,x)-u(t,x)\bigr\|^2\Bigr],
$$

其中 $u_t(x)=\mathbb{E}_{x_1\sim p_{1\mid t}}[u_t(x\mid x_1)]$，替换为对**条件**向量场 $u_t(x\mid x_1)$ 回归、同时边缘化 $x_1$ 的等价损失：

$$
\mathcal{L}_{\mathrm{CFM}}(\theta) = \mathbb{E}_{t\sim\mathcal{U}[0,1],\,x_1\sim q_1,\,x_t\sim p_t(x\mid x_1)}\Bigl[\bigl\|u_\theta(t,x_t)-u_t(x_t\mid x_1)\bigr\|^2\Bigr].
$$

两者的等价性体现在

$$
\nabla_\theta\mathcal{L}_{\mathrm{FM}}(\theta) = \nabla_\theta\mathcal{L}_{\mathrm{CFM}}(\theta),
$$

因此可以用 $\mathcal{L}_{\mathrm{CFM}}$ 来训练参数化向量场 $u_\theta$。证明的关键思路如下：把两个损失中的平方项展开，可以看到平方项相同或与 $\theta$ 无关，只需证明交叉项的内积相等。对 $\mathcal{L}_{\mathrm{FM}}$ 的内积项，

$$
\begin{aligned}
\mathbb{E}_{x\sim p_t}\bigl\langle u_\theta(t,x),u_t(x)\bigr\rangle
&= \int \left\langle u_\theta(t,x),\int u_t(x\mid x_1)\frac{p_t(x\mid x_1)q_1(x_1)}{p_t(x)}\,\mathrm{d}x_1\right\rangle p_t(x)\,\mathrm{d}x \\
&= \int \left\langle u_\theta(t,x),\int u_t(x\mid x_1)p_t(x\mid x_1)q_1(x_1)\,\mathrm{d}x_1\right\rangle \mathrm{d}x \\
&= \iint \bigl\langle u_\theta(t,x),u_t(x\mid x_1)\bigr\rangle p_t(x\mid x_1)q_1(x_1)\,\mathrm{d}x_1\,\mathrm{d}x \\
&= \mathbb{E}_{q_1(x_1)p_t(x\mid x_1)}\bigl\langle u_\theta(t,x),u_t(x\mid x_1)\bigr\rangle.
\end{aligned}
$$

第一步用了 $u_t(x)$ 的条件期望表达式。CFM 损失的好处在于：一旦定义了条件概率路径 $p_t(x\mid x_1)$，就可以直接用数据目标 $q_1$ 的样本 $(x_1^{(i)})_{i=1}^n$ 构造目标函数的无偏蒙特卡洛估计。该估计只涉及联合分布 $q_1(x_1)p_t(x\mid x_1)$ 下的期望，条件向量场 $u_t(x\mid x_1)$ 与 $p_t(x\mid x_1)$ 都容易获得；相比之下，边缘向量场 $u_t$ 需要对后验 $p_{1\mid t}(x_1\mid x)$ 求期望。

还有一点值得强调：CNF 的最大似然损失并不偏好某个特定的 $u_t$，而 CFM 损失通过选择条件向量场，明确指定了 $u_\theta$ 要回归的那个目标向量场。

### 高斯概率路径

下面看一个实用的条件向量场及其概率路径的例子。假设我们希望条件向量场生成的是一族高斯分布：

$$
p_t(x\mid x_1) = \mathcal{N}\bigl(x;\mu_t(x_1),\sigma_t(x_1)^2 I\bigr),
$$

其中均值为 $\mu_t(x_1)$，标准差为 $\sigma_t(x_1)$。诱导该条件概率路径的一个条件向量场为

$$
u_t(x\mid x_1) = \frac{\dot{\sigma}_t(x_1)}{\sigma_t(x_1)}\bigl(x-\mu_t(x_1)\bigr) + \dot{\mu}_t(x_1). \tag{18}
$$

**证明**

条件流为

$$
\phi_t(x\mid x_1) = \mu_t(x_1) + \sigma_t(x_1)x,
$$

我们要找 $u_t(x\mid x_1)$ 使得

$$
\frac{\mathrm{d}}{\mathrm{d}t}\phi_t(x) = u_t\bigl(\phi_t(x)\mid x_1\bigr).
$$

左端等于

$$
\frac{\mathrm{d}}{\mathrm{d}t}\phi_t(x) = \dot{\mu}_t(x_1) + \dot{\sigma}_t(x_1)x.
$$

因此需要

$$
\dot{\mu}_t(x_1) + \dot{\sigma}_t(x_1)x = u_t\bigl(\phi_t(x)\mid x_1\bigr).
$$

设 $u_t$ 具有形式

$$
u_t\bigl(\phi_t(x)\mid x_1\bigr) = h\bigl(t,\phi_t(x),x_1\bigr)\dot{\mu}_t(x_1) + g\bigl(t,\phi_t(x),x_1\bigr)\dot{\sigma}_t(x_1),
$$

逐项比较可得

$$
h\bigl(t,\phi_t(x),x_1\bigr)=1,\qquad g\bigl(t,\phi_t(x),x_1\bigr)=x.
$$

最简单的解是取常数函数 $h(t,x,x_1)=1$，以及

$$
g(t,x,x_1) = \phi_t^{-1}(x) = \frac{x-\mu_t(x_1)}{\sigma_t(x_1)},
$$

这样 $g(t,\phi_t(x),x_1)=\phi_t^{-1}(\phi_t(x))=x$。于是

$$
u_t(x\mid x_1) = \dot{\mu}_t(x_1) + \dot{\sigma}_t(x_1)\frac{x-\mu_t(x_1)}{\sigma_t(x_1)},
$$

即式 (18)。

**例：线性插值**

均值与标准差都可以取最简单的线性插值：

$$
\mu_t(x_1)\triangleq tx_1,\qquad \sigma_t(x_1)\triangleq (1-t)+t\sigma_{\min},
$$

其导数为

$$
\dot{\mu}_t(x_1)\triangleq x_1,\qquad \dot{\sigma}_t(x_1)\triangleq -1+\sigma_{\min}.
$$

于是

$$
\bigl(\mu_0(x_1)+\sigma_0(x_1)x_1\bigr)\sim p_0,\qquad \bigl(\mu_1(x_1)+\sigma_1(x_1)x_1\bigr)\sim\mathcal{N}(x_1,\sigma_{\min}^2 I).
$$

若令 $p_0=\mathcal{N}([-\mu,0],I)$、$p_1=\mathcal{N}([+\mu,0],I)$（$\mu>0$），就回到了前面的 G-to-G 例子。把上述 $\mu_t(x_1)$、$\sigma_t(x_1)$ 代入式 (18)，并记 $\sigma_t(x_1)=1-(1-\sigma_{\min})t$，可得

$$
\begin{aligned}
u_t(x\mid x_1) &= \frac{-(1-\sigma_{\min})}{1-(1-\sigma_{\min})t}(x-tx_1) + x_1 \\
&= \frac{1}{(1-t)+t\sigma_{\min}}\Bigl(-(1-\sigma_{\min})(x-tx_1)+\bigl(1-(1-\sigma_{\min})t\bigr)x_1\Bigr) \\
&= \frac{x_1-(1-\sigma_{\min})x}{1-(1-\sigma_{\min})t}.
\end{aligned}
$$

下图对比了条件流 $\phi_t(x_0\mid x_1)$（上图）与边缘流 $\phi_t(x_0)$（下图）。路径按 $x_0$ 第二个分量的符号着色，以突出条件流与边缘流的差异。

*图 14：沿条件向量场 $u_t(x\mid x_1)$ 从 $p_0$ 到 $p_1$ 的路径实现；路径按 $t=1$ 时第二个分量的符号着色。*

*图 15：沿真实边缘向量场 $u_t(x)$ 从 $p_0$ 到 $p_1$ 的路径；同样按第二个分量的符号着色。*

### CFM 并非完美无缺

很遗憾，并不是。**条件路径的交叉**会带来两个问题，其后果是：

- 边缘路径不再笔直 $\Rightarrow$ ODE 难以积分 $\Rightarrow$ 推理采样慢；
- 同一个加噪点 $x_t$ 可能对应多个 $x_1$ $\Rightarrow$ CFM 损失方差大 $\Rightarrow$ 训练收敛慢。

下面仍从 G-to-G 例子出发理解这两点。条件向量场 $u_t(x\mid x_1)$ 的路径实现（即从过程 $x_1\sim q_1$、$x_t\triangleq\phi_t(x\mid x_1)$ 中采样）与边缘路径相当不同。

*图 16：对 $p_0=p_1=\mathcal{N}(0,1)$，取两个不同的 $x_1^{(1)},x_1^{(2)}\sim q_1$，在条件向量场 $u_t(x\mid x_1)=(1-t)x+tx_1$ 下的条件路径实现。*

*图 17：沿真实边缘向量场 $u_t(x)$ 从 $p_0$ 到 $p_1$ 的路径。*

可以看到，**边缘路径 $\phi_t(x)$ 不会相交**，这本质上是 ODE 解的唯一性。对条件向量场 $u_t(x\mid x_1)$ 的单次实现而言，路径 $\phi_t(x\mid x_1)$ 本身也不会自交；但对应**不同**数据样本 $x_1\sim q_1$ 的条件路径之间却可能相交。

考虑可视化中两条高亮路径，对应的数据样本分别为 $x_1^{(1)}$ 与 $x_1^{(2)}$。用随机梯度下降（SGD）学习参数化向量场 $u_\theta(t,x)$ 时，CFM 损失近似为

$$
\mathcal{L}_{\mathrm{CFM}}(\theta)\approx \frac{1}{2}\bigl\|u_\theta(t,x_t^{(1)})-u_t(x_t^{(1)}\mid x_1^{(1)})\bigr\|^2 + \frac{1}{2}\bigl\|u_\theta(t,x_t^{(2)})-u_t(x_t^{(2)}\mid x_1^{(2)})\bigr\|^2,
$$

其中 $t\sim\mathcal{U}[0,1]$，$x_1^{(1)},x_1^{(2)}\sim q_1$，$x_t^{(i)}\sim p_t(\cdot\mid x_1^{(i)})$。我们据此对 $\theta$ 求梯度并更新。问题在于：这相当于要求 $u_\theta(t,x)$ 同时对齐两个不同的向量场，而在我们真正想学的边缘向量场 $u(t,x)$ 下，这两个条件方向不可能同时成立。这会增大梯度估计的方差，从而拖慢收敛。

在稍微复杂一点的场景中，这一现象更加明显。下面借用 Liu 等（2022）的经典例子：参考分布与目标分布都是二维高斯混合，只是均值在 $x$ 方向上的符号相反：

$$
\begin{aligned}
p_0 &= \frac{1}{2}\mathcal{N}([-\mu,-\mu],I) + \frac{1}{2}\mathcal{N}([-\mu,+\mu],I), \\
p_1 &= \frac{1}{2}\mathcal{N}([+\mu,-\mu],I) + \frac{1}{2}\mathcal{N}([+\mu,+\mu],I), \\
\phi_t(x_0\mid x_1) &= (1-t)x_0 + tx_1,
\end{aligned}
$$

取 $\mu=10$，除非另有说明。

*图 18：条件向量场 $u_t(x\mid x_1)$ 下的条件路径实现。*

*图 19：边缘向量场 $u_t(x)$ 下的边缘路径实现。*

图 19 中的边缘路径与图 18 中的条件路径差异极大：训练时路径可以相交，采样时却不行（ODE 解具有唯一性）。因此在边缘图中，一些路径相当弯曲，推理时 ODE 求解器需要更多的离散步数。同时，这种交叉也会导致 $t\approx 0.5$ 附近 CFM 损失的估计方差显著增大。

*图 20：条件路径 $\phi_t(x_0\mid x_1)$ 的实现。*

*图 21：蓝、红两条轨迹在 $p_{1\mid t}$ 下条件向量场的方差。*

更一般地说，参考分布中彼此任意接近的样本，可能被同时关联到不同的目标模态，从而导致向量场回归损失的方差居高不下。直观的解决思路是：不要让数据样本与参考样本随意配对，而应把彼此靠近的样本配成一对。下面通过耦合与最优传输来展开这一想法。

### 耦合

到目前为止，我们都是对数据点 $x_1$ 做条件化再边缘化来构造向量场 $u_t$，这称为**单端条件化**（one-sided conditioning）：概率路径通过对 $z=x_1$ 做边缘化得到，

$$
p_t(x_t) = \int p_t(x_t\mid z)q(z)\,\mathrm{d}z = \int p_t(x_t\mid x_1)q(x_1)\,\mathrm{d}x_1,
$$

例如 $p(x_t\mid x_1)=\mathcal{N}(x_t\mid x_1,(1-t)^2)$。

*图 22：单端插值（引自 Albergo 与 Vanden-Eijnden，2022，图 2）。*

更一般地，我们可以对潜在变量 $z$ 做条件化与边缘化，最小化如下损失：

$$
\mathcal{L}_{\mathrm{CFM}}(\theta) = \mathbb{E}_{(t,z,x_t)\sim\mathcal{U}[0,1]q(z)p(\cdot\mid z)}\Bigl[\bigl\|u_\theta(t,x_t)-u_t(x_t\mid z)\bigr\|^2\Bigr].
$$

Liu 等（2023）、Tong 等（2023）、Albergo 与 Vanden-Eijnden（2022）以及 Pooladian 等（2023）建议同时以过程的**两个端点** $z=(x_1,x_0)$ 为条件，即**双端条件化**（two-sided conditioning）。此时边缘概率路径定义为

$$
p_t(x_t) = \int p_t(x_t\mid z)q(z)\,\mathrm{d}z = \iint p_t(x_t\mid x_1,x_0)q(x_1,x_0)\,\mathrm{d}x_1\,\mathrm{d}x_0.
$$

为了保证边缘分布在两端满足要求 $p_0=q_0$、$p_1=q_1$，需要对 $p_t(x_t\mid x_1,x_0)$ 施加边界条件 $p_0(\cdot\mid x_1,x_0)=\delta_{x_0}$、$p_1(\cdot\mid x_1,x_0)=\delta_{x_1}$。例如确定性线性插值给出 $p(x_t\mid x_0,x_1)=\delta_{(1-t)x_0+tx_1}(x_t)$；而对耦合 $z=(x_1,x_0)$ 最简单的选择是独立采样，$q(x_1,x_0)=q_1(x_1)q_0(x_0)$。

*图 23：双端插值（引自 Albergo 与 Vanden-Eijnden，2022，图 2）。*

双端条件化的主要优势之一，是允许使用非高斯的参考分布 $q_0$。如果取标准正态作为噪声分布 $q(x_0)=\mathcal{N}(0,I)$，就恢复出前面相同的单端条件概率路径：

$$
p(x_t\mid x_1) = \int p(x_t\mid x_0,x_1)q(x_0)\,\mathrm{d}x_0 = \mathcal{N}\bigl(x_t\mid tx_1,(1-t)^2\bigr).
$$

#### 最优传输（OT）耦合

现在回到之前的想法：不再使用独立耦合（即独立配对），而是用一个联合分布 $q(x_1,x_0)\neq q_1(x_1)q_0(x_0)$ 来关联样本对 $(x_1,x_0)$。Tong 等（2023）与 Pooladian 等（2023）建议使用**最优传输耦合**：

$$
q(x_1,x_0) = \pi(x_1,x_0)\in\arg\inf_{\pi\in\Pi}\int \|x_1-x_0\|_2^2\,\mathrm{d}\pi(x_1,x_0), \tag{OT}
$$

也就是使最优传输（Wasserstein）代价最小（Monge，1781；Peyré 与 Cuturi，2020）。OT 耦合把样本 $x_0$ 与 $x_1$ 配在一起，使总距离最小。与独立耦合（图 25）相比，OT 耦合（图 26，改自 Tong 等，2023）的路径不会交叉，从而带来更低的训练方差与更快的采样速度。

*图 24：单端条件化（Lipman 等，2022）。*

*图 25：双端条件化（Tong 等，2023）。*

*图 26：OT 耦合（Tong 等，2023）。*

实际中无法直接计算连续分布 $x_1\sim q_1$ 与 $x_0\sim q_0$ 之间的最优耦合 $\pi$，因为求解该问题的算法目前只对有限分布已知；更何况，找到从 $q_0$ 到 $q_1$ 的映射，本身就是我们试图解决的生成建模问题。Tong 等（2023）与 Pooladian 等（2023）提出只在每个 mini-batch 的数据与噪声样本上计算最优耦合，称为 **mini-batch OT**（Fatras 等，2020）。这种做法具备可扩展性：对有限样本集合，OT 问题可以通过 Sinkhorn 算法以二次复杂度求解（Peyré 与 Cuturi，2020），得到“输入” $(x_0^{(i)})_{i=1}^B$ 与“输出” $(x_1^{(j)})_{j=1}^B$ 上的联合分布 $\gamma(i,j)$，使期望距离近似最小。随后构造训练 batch 有两种方式：一是对 $\gamma(i,j)$ 求期望，考虑全部 $n^2$ 个样本对；二是按 $(i',j')\sim\gamma$ 采样新的训练对 $(x_0^{(i')},x_1^{(j')})$。

在 mini-batch OT 中，两侧经验分布的权重都是 $1/n$，因此可以通过求解**线性指派问题**（linear assignment problem）找到使 OT 代价最小的 $\gamma$：结果是一个恰有 $n$ 个非零项的稀疏矩阵，每个非零项权重为 $1/n$。此时虽然联合分布名义上有 $n^2$ 项，实际只需考虑 $n$ 个互不相交的配对——实践中通常正是这样做的。若求解指派问题过于昂贵，也可以使用 Sinkhorn 算法并从耦合中采样。需要注意，从 $\gamma(i,j)$ 采样得到的新 batch 大小不必等于构造 OT 时的 batch 大小（可以带放回采样），不过实践中通常保持二者一致（如 Tong 等，2023）。

把 mini-batch OT 用于前面的 G-to-G 例子，几乎可以完全消除路径交叉现象。

*图 27：G-to-G 例子中均匀配对（左）与 OT 配对（右）的对比。*

在更复杂的 MoG-to-MoG 例子中也能观察到类似效果。

*图 28：MoG-to-MoG 例子中均匀配对（左）与 OT 配对（右）的对比。*

总的来说，在上述例子里，mini-batch OT 相比均匀采样构造 batch 似乎是一种严格的改进；在广泛的应用中，它也被证明能够提升实际性能（Tong 等，2023；Klein 等，2023）。另外，式 (OT) 中只使用了平方欧氏距离来最小化期望距离；构造耦合 $\gamma(i,j)$ 时完全可以换成其他距离度量。例如用 CNF 对分子建模时，可以要求配对的 $x_0^{(i)}$ 与 $x_1^{(j)}$ 同时满足旋转对齐，Klein 等（2023）就采用了这样的做法。

## 小结

简而言之，flow matching 提供了一种高效训练连续归一化流的方法：直接对向量场做回归，而不必显式地按最大似然训练。其关键在于把目标向量场构造为简单条件向量场的边缘化；这些条件向量场在边缘意义下于参考分布与数据分布之间插值，同时可以显式求值与对时间积分。随后，用神经网络参数化向量场并对这些条件向量场做回归即可完成训练。与 CNF 一样，推理时通过求解与神经向量场对应的 ODE 得到样本。

本文有意没有讨论扩散（基于分数的）模型，因为理解 flow matching 并不需要它们；不过两者关系非常密切，在某些设定下甚至完全等价。作者计划在后续文章中继续探讨这些联系以及更一般的推广。

---

**原文链接：** [An introduction to Flow Matching](https://mlg.eng.cam.ac.uk/blog/2024/01/20/flow-matching.html) — Tor Fjelde、Emile Mathieu、Vincent Dutordoir，Cambridge Machine Learning Group Blog，2024 年 1 月 20 日。

# 常微分方程（ODE）导论

本文是系列文章的第二篇。第一篇介绍了 ODE、SDE 及其在机器学习中的用途；本文面向读者通俗地介绍常微分方程；第三篇将讨论一阶 ODE 的解析解法，第五篇将讨论 ODE 的数值解法。

在第一篇中，我们把 ODE 看作离散序列在更新间隔趋于零时的极限。本文从 ODE 的定义出发，区分不同类型的 ODE 并介绍相关术语，随后讨论“求解”一个 ODE 究竟意味着什么，以及判断 ODE 是否存在解的条件。到第三篇我们会看到，解法大致分为两类：解析解与数值解；届时会分别介绍这两类方法中最重要的技术。

## ODE 的定义

**常微分方程**（ordinary differential equation，ODE）描述的是一个函数 $\textrm{x}[t]$ 的导数之间所满足的关系。例如：

$$
\frac{d^2\textrm{x}[t]}{dt^2} + 0.1 \frac{d\textrm{x}[t]}{dt} = \sin[t] + 1, \tag{1}
$$

其中 $t$ 表示时间，$\textrm{x}[t]$ 是待求函数。为了书写简洁，通常不显式写出函数的自变量，更常见的写法是：

$$
\frac{d^2 x}{dt^2} + 0.1 \frac{dx}{dt} = \sin[t] + 1. \tag{2}
$$

所谓**求解** ODE，就是找到一个满足该方程约束的函数 $\textrm{x}[t]$；从这个意义上说，ODE 可以看作对这个函数的一种隐式描述。

*图 1：一个 ODE 及其解。该 ODE 可以表示为方向场：在每一组 $(t, x)$ 取值处（横轴为 $t$，纵轴为 $x$），导数 $dx/dt$ 用箭头表示。导数为零时箭头水平；导数为正时箭头向上；导数为负时箭头向下。图中的四条曲线是该方程的众多可能解中的四个，每条曲线都沿方向场中的箭头方向前进。*

事实上，满足方程的往往是一整族函数 $\textrm{x}[t]$（图 1）；如果不再附加其他约束，ODE 最完整的解会描述这整个函数族。对复杂的 ODE，要用数学方式刻画其解族通常并不容易；但对某些特殊类型的 ODE，解与解之间的关系非常简单。例如微分方程

$$
\frac{dx}{dt} = -0.4 \cos[2t] \tag{3}
$$

的解为 $x[t] = -0.2 \sin[2t] + C$，其中 $C$ 是任意常数（图 2）。把 $x[t]$ 的表达式代回原方程左端，容易验证它确实等于右端。

*图 2：解族。对某些 ODE，解族可以被简单地刻画：每个解之间只相差一个未知偏移量 $C$，其效果是把曲线整体上下平移。*

在这个例子里，只要选定常数 $C$（对应图 2 中的纵向偏移），就确定了解族中的一个成员；而在图 1 中，不同解之间的关系要复杂得多。本系列的目标之一，就是找出那些解之间存在简单关系的 ODE 类别，并刻画这种关系——这类方程也最容易得到解析解。

## 物理学中的微分方程

在深入 ODE 的细节之前，值得先想一想：为什么一开始要用这种隐式形式来描述函数？事实上，微分方程的研究起源于物理学，现实世界中的许多现象天然就是用导数来描述的。例如，一维情形下的牛顿第二定律为：

$$
\textrm{f}[t] = m \frac{d^2 x}{dt^2}, \tag{4}
$$

写成更典型的 ODE 形式就是：

$$
\frac{d^2 x}{dt^2} = \frac{1}{m}\,\textrm{f}[t], \tag{5}
$$

其中 $x$ 是物体位置，$m$ 是质量，$\textrm{f}[t]$ 是作用在物体上的时变外力。只要知道物体的初始位置和初始速度，就可以求解这个方程，得到此后位置随时间变化的函数。

同样，一维热方程描述单位长度细杆上的温度 $T$ 如何随位置 $u$ 与时间 $t$ 变化：

$$
\frac{\partial \textrm{T}[u,t]}{\partial t} = \kappa^2 \frac{\partial^2 \textrm{T}[u,t]}{\partial u^2}, \tag{6}
$$

其中 $\kappa^2$ 是材料的热扩散率。如果知道 $t=0$ 时细杆每个位置 $u$ 处的温度 $\textrm{T}[u,0]$，并且知道细杆两端 $\textrm{T}[\bullet,0]$ 与 $\textrm{T}[\bullet,1]$ 处的边界信息，就可以求解该方程，得到之后任意时刻 $t$、任意位置 $u$ 处的温度 $\textrm{T}[u,t]$。

ODE 虽然起源于物理学，后来却广泛应用于包括机器学习在内的诸多工程领域。只要一个问题关心的是大量微小局部变化累积起来的效果，这些方法就适用。

## ODE 的术语与性质

ODE 文献中术语繁多，其中大部分与方程的分类有关。本节介绍其中常见的概念。

### 基本术语

**因变量**：ODE 中我们希望求解的函数 $\textrm{x}[t]$ 称为因变量。

**自变量**：因变量所依赖的量 $t$ 称为自变量。

**向量微分方程**：有时存在多个因变量 $x_1, x_2, \ldots$，以及多个相互耦合的微分方程。例如：

$$
\begin{aligned}
\frac{dx_1}{dt} &= -4x_1 + 2x_2 + 3 \\
\frac{dx_2}{dt} &= 3x_1 - 5x_2 + 2
\end{aligned} \tag{7}
$$

含有多个因变量 $\mathbf{x}\in\mathbb{R}^D$ 的 ODE 称为**向量微分方程**。令 $\mathbf{x}=[x_1,x_2]^T$，可以把式 (7) 中的耦合方程合并为一个向量微分方程：

$$
\frac{d\mathbf{x}}{dt} = \begin{bmatrix}-4 & 2 \\ 3 & -5\end{bmatrix}\mathbf{x} + \begin{bmatrix}3\\2\end{bmatrix}. \tag{8}
$$

**偏微分方程**：类似地，有时自变量也不止一个。例如下面的方程含有自变量 $u$ 与 $v$：

$$
xu\frac{\partial^2 x}{\partial u^2} + x^2uv\frac{\partial^2 x}{\partial u\partial v} + xv\frac{\partial^2 x}{\partial v^2} + \left(\frac{\partial x}{\partial u}\right)^2 + \left(\frac{\partial x}{\partial v}\right)^2 + x^3 = 0. \tag{9}
$$

此时 $x[u,v]$ 是多个变量的函数，导数变成偏导数。这类方程称为**偏微分方程**（partial differential equation，PDE）。

**阶**：微分方程的阶，指方程中出现的最高阶导数。例如式 (8) 是一阶微分方程，式 (9) 是二阶偏微分方程。

一个含单个因变量 $x$ 的 $n$ 阶微分方程，可以通过引入对应各阶导数的新变量，转化为 $\mathbf{x}\in\mathbb{R}^n$ 上的向量方程。例如考虑

$$
\frac{d^2x}{dt^2} + 2\frac{dx}{dt} + 3x = t^2. \tag{10}
$$

令 $\tilde{x}$ 为 $x$ 的一阶导数：

$$
\tilde{x} \triangleq \frac{dx}{dt}, \tag{11}
$$

于是

$$
\frac{d\tilde{x}}{dt} = \frac{d^2x}{dt^2}. \tag{12}
$$

据此可写成

$$
\begin{bmatrix} \frac{dx}{dt} \\ \frac{d\tilde{x}}{dt} \end{bmatrix} = \begin{bmatrix}0 & 1 \\ -3 & -2\end{bmatrix}\begin{bmatrix}x\\\tilde{x}\end{bmatrix} + \begin{bmatrix}0\\t^2\end{bmatrix}, \tag{13}
$$

其中第一行正是式 (11) 的定义，第二行则是把原 ODE 变形、将二阶导数项单独留在左端所得。类似地，一个 $\mathbf{x}\in\mathbb{R}^D$ 上的 $n$ 阶向量微分方程，可以转化为含 $N\times D$ 个变量的一阶方程组。

### ODE 的性质

下面介绍 ODE 可能具有的几个性质：时不变性、线性、线性齐次性以及欧拉齐次性。这些性质与方程是否容易求解密切相关——方程具备其中一项或多项性质时，更有可能找到解析解。

**时不变性**：考虑因变量为 $x$、自变量为时间 $t$ 的 ODE。若 $x$ 的变化率不显式依赖于时间 $t$，则称该 ODE 是时不变的。例如下面两个方程都是时不变的：

$$
\begin{aligned}
\frac{d^2x}{dt^2} &= 3\exp[x] \\
2\frac{d\mathbf{x}}{dt} - 3\mathbf{x} &= 0
\end{aligned} \tag{14}
$$

而下面这些则不是：

$$
\begin{aligned}
\frac{d^2x}{dt^2} &= 3\exp[x]\,t^3 \\
2\frac{d\mathbf{x}}{dt} - 3\sin[t]\mathbf{x} &= \mathbf{A}\mathbf{x}\cdot t
\end{aligned} \tag{15}
$$

**线性**：若 ODE 中每一项都正比于因变量 $x$ 及其导数，或者只是 $t$ 的函数，则方程是线性的。例如：

$$
\begin{aligned}
t^2\frac{d^2x}{dt^2} - (t^2+1)x &= \sin[t] \\
\exp[t]\frac{d\mathbf{x}}{dt} - \sin[t]\mathbf{x} &= \mathbf{0}
\end{aligned} \tag{16}
$$

注意，与 $x$ 及其导数相乘的 $t$ 的函数可以具有任意形式。下面这些 ODE 则是非线性的：

$$
\begin{aligned}
\left(\frac{d^2x}{dt^2}\right)^2 - t\frac{dx}{dt} &= \cos[t] \\
t^2\frac{d\mathbf{x}}{dt} - \sin[\mathbf{x}^T\mathbf{x}]\,\mathbf{x}\cdot t &= \mathbf{0}
\end{aligned} \tag{17}
$$

原因是其中出现了因变量或其导数的非线性函数（$\bullet^2$、$\sin[\bullet^T\bullet]$），整体不再满足“每项关于 $x$ 及其导数线性”的要求。线性之所以重要，是因为线性 ODE 通常比非线性 ODE 更容易求解。

**线性齐次性**：线性 ODE 又可分为齐次与非齐次。这一区分偏技术性，但很关键，因为后面会看到，齐次方程的解通常更容易求。若线性方程具有如下形式，则称它是齐次的：

$$
\textrm{a}_k[t]\frac{d^kx}{dt^k} + \textrm{a}_{k-1}[t]\frac{d^{k-1}x}{dt^{k-1}} + \cdots + \textrm{a}_2[t]\frac{d^2x}{dt^2} + \textrm{a}_1[t]\frac{dx}{dt} + \textrm{a}_0[t]x = 0, \tag{18}
$$

其中 $\textrm{a}_0[t],\ldots,\textrm{a}_k[t]$ 是 $t$ 的任意函数。相反，若方程形如

$$
\textrm{a}_k[t]\frac{d^kx}{dt^k} + \textrm{a}_{k-1}[t]\frac{d^{k-1}x}{dt^{k-1}} + \cdots + \textrm{a}_2[t]\frac{d^2x}{dt^2} + \textrm{a}_1[t]\frac{dx}{dt} + \textrm{a}_0[t]x = \textrm{b}[t], \tag{19}
$$

则它是非齐次的。换言之，齐次线性方程中没有只依赖于 $t$ 的独立项 $\textrm{b}[t]$；这里的 $\textrm{b}[t]$ 称为**驱动项**。

**欧拉齐次性**：还有一种齐次性适用于 ODE。对函数 $\textrm{f}[x,y]$（注意它本身不是 ODE），若对任意标量 $\lambda$ 都有

$$
\textrm{f}[\lambda x,\lambda y] = \lambda^k \textrm{f}[x,y], \tag{20}
$$

则称该函数是齐次的，其中 $k$ 称为**次数**。在 ODE 的语境下，我们通常关心 $k=1$ 的情形，因此工作定义取为：

$$
\textrm{f}[\lambda x,\lambda y] = \textrm{f}[x,y]. \tag{21}
$$

若该性质成立，就可以把 $\textrm{f}[x,y]$ 改写为关于两个输入之比的新函数 $\textrm{h}[x/y]$——因为只有这样，式 (21) 左端的两个 $\lambda$ 因子才能相互抵消，得到右端。

基于此，我们称一个一阶微分方程是齐次的，如果它具有如下形式：

$$
\frac{dx}{dt} = \textrm{h}\left[\frac{x}{t}\right]. \tag{22}
$$

下面两个例子分别是线性与非线性欧拉齐次微分方程：

$$
\begin{aligned}
\frac{dx}{dt} &= -\frac{x}{t} \\
\frac{dx}{dt} &= -\frac{t(t-x)}{x^2}
\end{aligned} \tag{23}
$$

对后一个方程，只需把右端改写为 $x/t$ 的函数，即可验证其齐次性。

## 解

现在转向真正**求解** ODE。前面说过，这意味着找到满足该 ODE 的函数 $\textrm{x}[t]$。

### 解族

ODE 通常有多个解：满足方程的不是单个函数，而是一族函数 $\textrm{x}[t]$。不同类别的 ODE，其解族成员之间的关系也不相同。从数学上看，这种族关系来自求解过程中出现的未知积分常数，因此成员之间的关系可以提示方程应当如何求解。下面考察几类 ODE 的解之间的关系。

**右端只依赖 $t$**：考虑

$$
\frac{dx}{dt} = \textrm{f}[t]. \tag{24}
$$

若 $\textrm{x}[t]$ 是一个解，那么显然 $\tilde{\textrm{x}}[t] = C + \textrm{x}[t]$ 也是解，其中 $C$ 为任意标量常数。这是因为 $\textrm{x}[t]$ 与 $\tilde{\textrm{x}}[t]$ 对 $t$ 的导数相同（图 3）。类似地，某些二阶方程的解族由两个未知常数联系起来。

*图 3：右端只含 $t$ 的一阶 ODE 的解族。若 $\textrm{x}[t]$ 是解，则 $\tilde{\textrm{x}}[t] = C+\textrm{x}[t]$ 也是解，其中 $C$ 为任意常数。在实际图像上，这相当于把解曲线彼此上下平移。*

**右端只依赖 $x$（时不变）**：考虑时不变方程

$$
\frac{dx}{dt} = \textrm{f}[x]. \tag{25}
$$

顾名思义，时不变方程的解不依赖于特定时刻 $t$：若 $x[t]$ 是解，则对任意常数 $\tau$，$x'[t] = x[t+\tau]$ 也是解（图 4）。

*图 4：时不变 ODE 的解族。若 $x[t]$ 是解，则 $x'[t] = x[t+\tau]$ 也是解。在实际图像上，这相当于把解曲线左右平移。*

**线性齐次 ODE**：考虑任意线性齐次方程，例如

$$
\textrm{a}_2[t]\frac{d^2x}{dt^2} + \textrm{a}_1[t]\frac{dx}{dt} + \textrm{a}_0[t]x = 0. \tag{26}
$$

若把解 $x[t]$ 乘以某个常数 $\lambda$，方程中每一项也都会乘以 $\lambda$：

$$
\lambda\cdot \textrm{a}_2[t]\frac{d^2x}{dt^2} + \lambda\cdot \textrm{a}_1[t]\frac{dx}{dt} + \lambda\cdot \textrm{a}_0[t]x = 0. \tag{27}
$$

提取公因子得

$$
\lambda\left(\textrm{a}_2[t]\frac{d^2x}{dt^2} + \textrm{a}_1[t]\frac{dx}{dt} + \textrm{a}_0[t]x\right) = 0. \tag{28}
$$

括号内为零，因此等式仍然成立。由此可知，若 $x[t]$ 是解，则 $\lambda x[t]$ 也是解，其中 $\lambda$ 为常数因子（图 5）；此外 $x[t]=0$ 始终是一个解，对应 $\lambda=0$。类似地可以证明，若 $x[t]$ 与 $x'[t]$ 都是齐次线性 ODE 的解，则它们的任意线性组合 $\alpha x[t] + \beta x'[t]$ 也是解。

*图 5：一阶线性齐次 ODE 的解族。若 $x[t]$ 是解，则 $\lambda x[t]$ 也是解。在图像上，这相当于把解曲线按常数比例纵向缩放。*

**欧拉齐次 ODE**：考虑形如

$$
\frac{dx}{dt} = \textrm{h}\left[\frac{x}{t}\right] \tag{29}
$$

的欧拉齐次方程。容易看出，若把 $x$ 与 $t$ 同乘常数 $\lambda$，方程左端的导数保持不变。在图 6a–b 中，沿所有 $x/t$ 为常数的射线（红色虚线），箭头方向都相同。其结果是：解会随着离原点 $(t=0,x=0)$ 越来越远，在 $t$ 和 $x$ 两个方向同时缩放。图 6c 中，曲线的最低点出现在更晚的时刻 $t$（向右移动），而对应的 $x$ 值也随之增大（向上移动），正是这一性质的表现。

*图 6：一阶欧拉齐次 ODE 的解族。a–b）对任意固定的 $x/t$，其导数处处相同；红色虚线表示 $x/t$ 为常数的射线，沿每条线箭头完全一致。c–d）在实际图像上，这表示解根据与 $(t=0,x=0)$ 的距离在 $t$ 与 $x$ 上同时缩放。*

### 边界条件

我们通常还会附加约束，从较大的解族中选出**特解**。这些约束称为**边界条件**，分为两类。

**初值边界条件**（图 7）在自变量的某个初始值处（通常是 $t=0$）指定因变量的值，可能还包括其导数的值。例如方程

$$
\frac{d^2x}{dt^2} + \frac{dx}{dt} = \textrm{f}[t] \tag{30}
$$

可以配以初始条件

$$
x[0] = 2 \quad\text{和}\quad \frac{dx[0]}{dt} = -3. \tag{31}
$$

*图 7：初值边界条件。a）ODE 通常有一族解（图中画出了其中四个成员）。b）初值条件指定函数上的一个点，从而确定解族中的一个成员；本例中初始条件 $x[0]=1.0$ 确定了对应的特解。*

与之相对，**边值条件**在自变量的多个取值处指定因变量的值。例如：

$$
x[0] = 2 \quad\text{和}\quad x[1] = 0.5. \tag{32}
$$

对含有多个自变量的问题，通常会从多个方向对解施加约束。图 8 给出了一维热方程（式 (6)）的一个解，展示每个位置 $u$ 处的温度 $\textrm{T}[u,t]$ 如何随时间演化。这里施加的初始条件为

$$
\textrm{T}[u,0] = 12\sin\left(\frac{9\pi u}{L}\right) - 7\sin\left(\frac{4\pi u}{L}\right), \tag{33}
$$

它给出了 $t=0$ 时各位置的温度；边界值条件为

$$
\begin{aligned}
\textrm{T}[0,t] &= 0 \\
\textrm{T}[1,t] &= 0
\end{aligned} \tag{34}
$$

它给出了任意时刻细杆两端 $u=0$、$u=1$ 处的温度。

*图 8：带边界条件的一维热方程。a）该方程描述一维细杆温度（因变量）随位置 $u$ 与时间 $t$ 的变化，颜色亮度表示温度；三条青色线给出边界条件的位置。竖线对应初始条件 $\textrm{T}[0,t]$，两条横线对应边界条件 $\textrm{T}[u,0]$ 与 $\textrm{T}[u,1]$。b）$t=0$（初始条件）以及随后 $t=2,3,6,8,10$ 时刻的温度分布。*

无论哪类边界条件，都可以指定解在某些位置的值，或指定其导数。上面的热方程例子给出的是函数值；我们也可以要求边界处导数为零，这等价于细杆两端没有热量流入或流出。指定解的值称为**狄利克雷边界条件**；指定导数称为**诺依曼边界条件**。

### 解的存在性

有些 ODE 与边界条件的组合根本没有解，另一些情况下解不唯一。对一般非线性 ODE，判断其是否有唯一解并不容易。但对形如

$$
\frac{dx}{dt} = \textrm{f}[x,t] \tag{35}
$$

且给定初始条件 $x[0], t[0]$ 的方程，**皮卡–林德勒夫定理**（Picard–Lindelöf theorem）给出了两个条件，保证在 $(x[0], t[0])$ 附近、区间 $[t_0-\epsilon, t_0+\epsilon]$ 上存在解：

- 函数 $\textrm{f}[x,t]$ 关于 $t$ 连续；
- 函数 $\textrm{f}[x,t]$ 关于 $x$ 利普希茨连续（即连续，且导数有有限上界）。

该定理有时被称为常微分方程的**基本定理**。

**反例 1**：违反第一个条件的 ODE 为

$$
\frac{dx}{dt} = \frac{1}{t-1}, \tag{36}
$$

配以 $t=1$ 时 $x=-1$ 的边界条件。该方程无解，因为右端在边界条件指定的位置处关于 $t$ 不连续（图 9a）：从左侧趋近 $t=1$ 时解趋于负无穷，从右侧趋近时趋于正无穷。

*图 9：解的存在性与唯一性。a）该 ODE 无解：边界条件（棕色圆点）处右端关于 $t$（水平方向）不连续，解从下方趋近 $t=1$ 时趋于负无穷，从上方趋近时趋于正无穷。b）该 ODE 有多个解（青色线为对所有 $t$ 取 $\textrm{x}[t]=0$，棕色线为 $t\ge 0$ 时的 $t^3$）：右端关于 $x$（竖直方向）在边界条件（棕色圆点）处不平滑，因而不是利普希茨连续的。沿此图从上到下，右端逐渐减小，到 $x=0$ 时突然变为虚数（阴影区域）。*

**反例 2**：违反第二个条件的 ODE 为

$$
\frac{dx}{dt} = 3x^{2/3}, \tag{37}
$$

边界条件为 $x=0$、$t=0$。它并不违反第一个条件——右端 $\textrm{f}[x,t]$ 关于 $t$ 是常数。但右端在 $x=0$ 处不连续（从实数突然变为虚数区域边界），因此 $\textrm{f}[x,t]$ 关于 $x$ 的导数

$$
\frac{d\textrm{f}[x,t]}{dx} = 2x^{-1/3} = \frac{2}{\sqrt[3]{x}} \tag{38}
$$

在 $x=0$ 处无界，无法保证解唯一。事实上，此时有两个可能的解：

$$
\textrm{x}[t] = \begin{cases} 0, & \forall t \\ t^3, & t\ge 0 \end{cases} \tag{39}
$$

两个解都可以通过代入左右两端验证。第一个解 $\textrm{x}[t]=0$ 显然成立；对第二个解，左右两端分别为

$$
\begin{aligned}
\frac{dx}{dt} &= \frac{d}{dt}t^3 = 3t^2 \\
3x^{2/3} &= 3\bigl(t^3\bigr)^{2/3} = 3t^2
\end{aligned} \tag{40}
$$

两者一致（图 9b）。

另外，**佩亚诺存在定理**（Peano existence theorem）对 ODE 所要求的条件比皮卡–林德勒夫定理更少，但它只断言解的存在性，不保证唯一性。

## 结语

本文介绍了 ODE 及其相关术语，讨论了“求解”ODE 的含义。我们看到 ODE 可以分为不同类别，各类方程的解族之间具有不同的关系；最后还讨论了一个 ODE 具有唯一解所需的条件。在本系列的第三篇中，我们将展示若干重要类型的 ODE 如何求解析解，并介绍在没有解析解时可供使用的数值方法。

---

**原文链接：** [Introduction to ODEs](https://rbcborealis.com/research-blogs/introduction-ordinary-differential-equations/) — S. Prince，RBC Borealis Research Blog，2025 年 1 月 22 日。

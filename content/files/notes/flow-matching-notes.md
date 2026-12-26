# Notes on Flow Matching

These notes summarize the core ideas of *An Introduction to Flow Matching* (Fjelde, Mathieu, and Dutordoir, 2024). The original post connects continuous normalising flows (CNFs) with modern diffusion-style generative models and explains how flow matching (FM) makes CNF training practical.

## The problem with training CNFs

A continuous normalising flow defines a time-dependent vector field `u_t(x)` and a flow `phi_t` satisfying `d phi_t / dt = u_t(phi_t(x_0))`. Starting from a simple distribution `p_0` (e.g. a standard Gaussian) and ending at the data distribution `p_1`, the probability path `p_t` evolves according to the transport equation:

`∂p_t/∂t = -div(u_t p_t)`

Along a trajectory, the log-density satisfies `d log p_t(x_t) / dt = -div u_t(x_t)`. A CNF can therefore be trained by maximum likelihood, but every training step would require integrating an ODE through time and estimating the divergence `div u_t` (for example with the Hutchinson trace estimator). Both are expensive, especially in high dimensions.

## Flow matching as regression

Flow matching replaces maximum likelihood with a direct regression objective on the vector field:

`L_FM(theta) = E_{t ~ U[0,1], x ~ p_t} ||u_theta(t, x) - u_t(x)||^2`

This objective is simulation-free: no ODE solver and no divergence estimate are needed during training. The catch is that the marginal vector field `u_t(x)` is unknown. The key idea is to construct a tractable training target without ever computing `u_t(x)` explicitly.

## Conditional flow matching

Condition on a data point `x_1 ~ q_1` and choose a tractable conditional path `p_t(x | x_1)` that starts from `p_0` at `t = 0` and ends near `x_1` at `t = 1`. The marginal path is then the mixture

`p_t(x) = integral q_1(x_1) p_t(x | x_1) dx_1.`

If `u_t(x | x_1)` generates the conditional path, the marginal vector field is its posterior expectation:

`u_t(x) = E_{x_1 ~ p_{1|t}} [u_t(x | x_1)].`

The central result is that regressing on the conditional field has the same gradients as the intractable marginal FM objective:

`L_CFM(theta) = E_{t, x_1 ~ q_1, x ~ p_t(. | x_1)} ||u_theta(t, x) - u_t(x | x_1)||^2`

`grad_theta L_FM = grad_theta L_CFM`

Training only needs samples `x_1` and `x_0`, plus an explicit formula for the conditional path and its vector field.

## Gaussian paths and linear interpolation

A convenient choice is a conditional Gaussian path `p_t(x | x_1) = N(mu_t(x_1), sigma_t(x_1)^2 I)`. One conditional vector field that generates it is

`u_t(x | x_1) = (dot_sigma_t / sigma_t) (x - mu_t(x_1)) + dot_mu_t.`

For the widely used linear interpolation `mu_t = t x_1` and `sigma_t = (1 - t) + t * sigma_min`, this becomes

`u_t(x | x_1) = [x_1 - (1 - sigma_min) x] / [(1 - t) + t * sigma_min].`

Sampling is then done by solving the ODE for the learned vector field from `t = 0` to `t = 1`, just like a CNF.

## Why coupling matters

With independent pairing of noise `x_0` and data `x_1`, conditional paths often cross. The marginal ODE flow cannot cross (solutions of an ODE are unique), so the averaged marginal paths become curved. That means more ODE steps at sampling time. Crossing also makes the CFM target ambiguous: one noisy point `x_t` can be associated with different data points `x_1`, which increases gradient variance and slows training.

One remedy is two-sided conditioning on `(x_0, x_1)` and a better coupling between the endpoints. Optimal transport (OT) coupling chooses the joint distribution minimizing `E ||x_1 - x_0||^2`, which tends to pair nearby endpoints and straightens the paths. Exact OT is intractable for continuous distributions, so practice uses mini-batch OT: solve an assignment or Sinkhorn problem inside each batch before computing the loss. This reduces crossings, lowers training variance, and often shortens the sampling path.

## Takeaway

Flow matching trains a continuous normalising flow by regression on conditional vector fields instead of likelihood. With Gaussian conditional paths the objective is simple and simulation-free, and sampling is ODE integration. The choice of conditional path and coupling, especially mini-batch optimal transport, strongly affects path curvature and training variance. The original post deliberately leaves score-based diffusion models aside, noting that the two families are closely related and equivalent in some settings.

---

**Original article:** [An Introduction to Flow Matching](https://mlg.eng.cam.ac.uk/blog/2024/01/20/flow-matching.html) by Tor Fjelde, Emile Mathieu, and Vincent Dutordoir — Cambridge Machine Learning Group Blog, January 20, 2024.

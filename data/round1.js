/* National Round 1: what the syllabus asks for each subtopic (from the Round 1 syllabus document,
   in its own terms), and quick-recall points for the last days before the round.
   Keyed by the topic ids in IOAI.ROUND1 (data/curriculum.js). Round 1 is theory only:
   understanding is enough to clear the cut-off; extra depth can still raise the score. */
(function () {
  'use strict';
  const IOAI = window.IOAI;

  IOAI.R1_NOTE = 'Round 1 is theory only. Understanding how each idea works is enough to clear the cut-off; studying beyond it can still raise your score.';

  IOAI.R1_GUIDE = {
    /* Topic 1: Python, its libraries and CPU vs GPU */
    'python': {
      need: 'Show a thorough understanding of Python: functions, classes, loops, object-oriented programming and the other fundamental programming ideas.',
      recall: ['Loops, functions, classes and OOP are the building blocks of every program you will read or write.', 'A class bundles data (attributes) with behaviour (methods); an object is one instance of it.']
    },
    'numpy-pandas': {
      need: 'Use NumPy and Pandas to work with arrays and data frames: create them, select from them and manipulate them.',
      recall: ['NumPy: fast n-dimensional arrays and vectorised maths, with no explicit Python loops.', 'Pandas: a Series is one labelled column (1D); a DataFrame is a labelled table (2D).', 'Broadcasting lets arrays of compatible shapes combine element by element.']
    },
    'sklearn': {
      need: 'Theory only: know what scikit-learn is and what it is used for. You need not memorise imports or code.',
      recall: ['The standard library for classical machine learning in Python.', 'Every model follows the same API: fit(X, y) to learn, predict(X) to use; transformers add transform().']
    },
    'pytorch': {
      need: 'Tell when to train on a CPU and when on a GPU, the pros and cons of each, and why tensors suit GPUs.',
      recall: ['CPU: a few powerful cores, good for sequential work and small tasks.', 'GPU: thousands of simpler cores that run the same operation on many numbers at once, so large matrix and tensor operations, and deep learning, run much faster.', 'Tensors are big blocks of numbers processed with identical operations, which maps directly onto GPU parallelism.']
    },

    /* Topic 2: Classical machine learning */
    'supervised': {
      need: 'Know what supervised learning is and when it is used; tell classification from regression and identify examples of each.',
      recall: ['Learn from labelled examples: inputs X with known answers y.', 'Classification predicts a category (spam or not); regression predicts a number (a house price).']
    },
    'linreg': {
      need: 'Understand fitting a line or model to predict a continuous value: features, coefficients (weights), predictions and minimising prediction error. An intuitive grasp of the regression equation is enough; heavy maths is not needed.',
      recall: ['Fits ŷ = w·x + b (one weight per feature) to predict a continuous value.', 'Training chooses the weights that minimise the error, usually the mean of squared residuals.']
    },
    'logreg': {
      need: 'Know that logistic regression is mainly for classification; understand the role of probabilities and the sigmoid, and how a probability becomes a class prediction.',
      recall: ['Used for classification, despite the name.', 'The sigmoid squashes any number into (0, 1), read as a probability; a threshold (usually 0.5) turns it into a class.']
    },
    'reg-l1l2': {
      need: 'Know why regularisation is used and how it reduces overfitting, and the conceptual difference between L1 and L2 and their effect on the weights. No derivations.',
      recall: ['Adds a penalty on large weights to the loss, which discourages overfitting.', 'L1 (Lasso) can push weights exactly to 0, so it also selects features.', 'L2 (Ridge) shrinks all weights smoothly towards 0, rarely exactly to 0.']
    },
    'knn': {
      need: 'Understand how K-NN predicts from nearby data points: the role of K and of distance or similarity, and the effect of a very small or very large K.',
      recall: ['Predicts from the K closest training points: majority vote for classification, average for regression.', 'Small K follows noise (overfits); large K over-smooths (underfits).', 'Distances need features on similar scales, so scale them first.']
    },
    'trees': {
      need: 'Understand how decision trees split data with features and rules: nodes, branches, leaves, depth and the basic idea of choosing a split. Be able to read a simple tree.',
      recall: ['Each internal node tests one feature against a threshold; leaves hold the prediction.', 'A split is chosen to make the groups purer (lower Gini impurity or entropy).', 'Depth controls complexity: deep trees overfit.']
    },
    'forests': {
      need: 'Know why combining models can improve performance, and the basic ideas of bagging, random forests and gradient boosting and how they differ. No implementation needed.',
      recall: ['Bagging: train models in parallel on bootstrap samples and average them; this mainly reduces variance.', 'A random forest is bagged decision trees that also pick from a random subset of features at each split.']
    },
    'boosting': {
      need: 'Know why combining models can improve performance, and the basic ideas of bagging, random forests and gradient boosting and how they differ. No implementation needed.',
      recall: ['Boosting: train models one after another, each correcting the errors of the ones before; this mainly reduces bias.', 'Gradient boosting fits each new tree to the remaining errors (the gradient of the loss).']
    },
    'svm': {
      need: 'Know the goal of an SVM: separating classes with a decision boundary and maximising the margin; have a basic idea of support vectors and kernels.',
      recall: ['Finds the boundary with the widest margin between the classes.', 'Support vectors are the training points closest to the boundary; they alone fix it.', 'Kernels let an SVM draw curved boundaries, as if the data were mapped into more dimensions.']
    },
    'unsupervised': {
      need: 'Know what unsupervised learning is and how it differs from supervised learning: the model finds patterns or structure in data without labelled outputs.',
      recall: ['No labels: the model finds structure on its own, such as groups (clustering) or fewer dimensions (PCA).']
    },
    'kmeans': {
      need: 'Understand clustering into K groups: centroids, assigning points to clusters, updating centroids, and the effect of choosing different values of K.',
      recall: ['Repeat: assign each point to its nearest centroid, then move each centroid to the mean of its points.', 'K is chosen by you; different K gives coarser or finer groups, and there is no single correct K (the elbow method helps).']
    },
    'pca': {
      need: 'Understand PCA as dimensionality reduction: find the directions of maximum variance and represent high-dimensional data with fewer dimensions; know why that helps visualisation.',
      recall: ['Finds new axes (principal components) along which the data varies most.', 'Keeping the first few compresses the data and lets you plot it in 2D or 3D.']
    },
    'other-unsup': {
      need: 'Recognition only: recognise t-SNE, UMAP, DBSCAN and hierarchical clustering as names of dimensionality-reduction or clustering methods. No mechanisms, parameters or comparisons.',
      recall: ['t-SNE and UMAP: non-linear dimensionality reduction, mostly for visualisation.', 'DBSCAN: density-based clustering.', 'Hierarchical clustering: builds nested clusters, drawn as a dendrogram.']
    },

    /* Topic 3: Data science and model evaluation */
    'splits': {
      need: 'Know why data is split into training, validation and test sets, what may and may not be used during training and evaluation, and why scores on the training data alone mislead.',
      recall: ['Train: fit the model. Validation: tune hyperparameters and choose models. Test: one final, unbiased check.', 'Never judge a model only on the data it was trained on.']
    },
    'metrics': {
      need: 'Know what accuracy, precision, recall and F1 are and how to calculate them.',
      recall: ['Accuracy = correct ÷ total.', 'Precision = TP ÷ (TP + FP): of the predicted positives, how many were right.', 'Recall = TP ÷ (TP + FN): of the actual positives, how many were found.', 'F1 = 2PR ÷ (P + R), the harmonic mean of precision and recall.']
    },
    'roc': {
      need: 'Interpret and understand the confusion matrix, ROC curves and AUC.',
      recall: ['Confusion matrix: the counts of TP, FP, TN and FN.', 'ROC curve: true positive rate against false positive rate as the threshold moves.', 'AUC: area under the ROC curve; 1 is perfect, 0.5 is guessing.']
    },
    'fit': {
      need: 'Understand underfitting and overfitting, their causes and effects on training and unseen data, and spot them from simple examples or performance curves.',
      recall: ['Underfitting: too simple, poor on training and test data.', 'Overfitting: too complex, excellent on training data but poor on test data; on curves, validation loss rises while training loss keeps falling.']
    },
    'bias-variance': {
      need: 'Have a basic idea of high bias and high variance and how they relate to underfitting and overfitting.',
      recall: ['High bias: wrong or oversimplified assumptions, which leads to underfitting.', 'High variance: too sensitive to the training data’s noise, which leads to overfitting.']
    },

    /* Topic 4: Neural networks and deep learning */
    'o3-neurons': {
      need: 'Know the structure of an artificial neuron (inputs, weights, bias, activation, output) and how neurons combine into layers to form networks.',
      recall: ['Neuron: weighted sum of inputs plus bias, passed through an activation.', 'Neurons side by side form a layer; layers stacked form a network.']
    },
    'o3-perceptron': {
      need: 'Understand the perceptron as weighted inputs combined into an output by a decision rule, and its limits, especially on problems that are not linearly separable.',
      recall: ['The simplest neural unit: weighted sum plus a step function.', 'It can only draw a straight line, so it cannot solve XOR or other non-linearly separable problems.']
    },
    'o3-forward': {
      need: 'Understand how input data passes through the layers to produce an output: weights, biases, activations and layer structure, conceptually.',
      recall: ['Data flows input → hidden layers → output, each layer computing its activations from the layer before.']
    },
    'gd': {
      need: 'Know the purpose of gradient descent, changing parameters to reduce the loss, and the ideas of learning rate, gradient and the direction of updates.',
      recall: ['Step the weights against the gradient: w ← w − η·∂L/∂w.', 'The learning rate η sets the step size.']
    },
    'o3-backprop': {
      need: 'Know why backpropagation is needed and how the error is passed backwards through the network to compute the gradients used to update the weights. Detailed calculus is not required.',
      recall: ['Passes the error backwards from the output towards the input with the chain rule.', 'Produces every weight’s gradient, which gradient descent then uses.']
    },
    'o3-activation': {
      need: 'Know why activation functions are used, the basic properties and shapes of ReLU, sigmoid and tanh, and why non-linear activations matter.',
      recall: ['ReLU = max(0, x): fast, and its gradient does not vanish for positive inputs.', 'Sigmoid: squashes to (0, 1), used for probabilities.', 'Tanh: squashes to (−1, 1), a zero-centred relative of the sigmoid.', 'Without non-linearity, any stack of layers collapses into one linear model.']
    },
    'o3-loss': {
      need: 'Know that a loss function measures prediction error and guides training; know the purpose and character of MSE, MAE and cross-entropy and when each is used.',
      recall: ['MSE: regression; squaring punishes large errors heavily.', 'MAE: regression; less affected by outliers.', 'Cross-entropy: classification; punishes confident wrong predictions hardest.']
    },
    'o3-mlp': {
      need: 'Understand the structure of an MLP and how several fully connected layers let a network model more complex relationships.',
      recall: ['Stacked fully connected layers with non-linear activations, able to model complex non-linear relationships.']
    },
    'o3-embed': {
      need: 'Understand turning text, images, audio or other data into numerical vectors (embeddings), and that embeddings can capture similarity or meaning.',
      recall: ['Embeddings are dense numeric vectors standing for words, images or other items.', 'Similar items get vectors close together, measured for example by cosine similarity.']
    },
    'o4-pool': {
      need: 'Know the purpose of pooling, the difference between max and average pooling, and how pooling changes the size and information content of representations.',
      recall: ['Downsamples feature maps: smaller and cheaper, keeping the key information.', 'Max pooling keeps the strongest signal in each window; average pooling keeps a smoothed one.', 'Pooling has no weights to learn.']
    },
    'o3-sgd': {
      need: 'Understand the difference between batch, stochastic and mini-batch gradient descent, conceptually.',
      recall: ['Batch: the whole dataset per update (slow, stable).', 'Stochastic: one example per update (fast, noisy).', 'Mini-batch: a small batch per update, the usual choice in practice.']
    },
    'o3-optim': {
      need: 'Know the purpose of momentum in optimisation and that Adam and AdamW are common adaptive optimisers. No implementation needed.',
      recall: ['Momentum accumulates past gradients, which smooths and speeds up progress.', 'Adam and AdamW adapt the step size for each parameter; AdamW applies weight decay separately and is the common default.']
    },
    'o3-lr': {
      need: 'Understand the role of the learning rate, what happens when it is too high or too low, the idea of convergence, and why training may fail to converge.',
      recall: ['Too high: overshoots, and the loss jumps around or diverges.', 'Too low: painfully slow, and may stall.', 'Convergence: the loss settles near a minimum.']
    },
    'o3-reg': {
      need: 'Understand how dropout, early stopping and weight decay reduce overfitting, and the basic idea of each.',
      recall: ['Dropout: switch off random neurons during training, so none can rely on another.', 'Early stopping: stop when the validation loss stops improving.', 'Weight decay: shrink weights a little each step, like L2.']
    },
    'o3-init': {
      need: 'Understand why weights must not all start the same and why a suitable initialisation helps training.',
      recall: ['Identical weights make every neuron in a layer learn the same thing (the symmetry problem).', 'Small random weights at the right scale (Xavier, He) break the symmetry and keep signals stable.']
    },
    'o3-bn': {
      need: 'Have a basic idea of batch normalisation and why it helps networks train more effectively.',
      recall: ['Normalises each layer’s inputs over the mini-batch, then rescales them with learned γ and β.', 'Stabilises and speeds up training, and allows higher learning rates.']
    },

    /* Topic 5: Computer vision */
    'o4-conv': {
      need: 'Understand convolution, kernels (filters), feature maps, stride and padding; why convolutions suit image data; and how early and deeper layers learn different visual features.',
      recall: ['A small kernel slides over the image and produces a feature map.', 'Stride is the step size; padding adds a border so edges are covered and size can be kept.', 'Output size = ⌊(n + 2p − k) ÷ s⌋ + 1.', 'Early layers find edges and textures; deeper layers find shapes, parts and whole objects.']
    },
    'o4-classify': {
      need: 'Understand the task of assigning an image to one or more categories, and the basic pipeline from image to model to class prediction.',
      recall: ['Pipeline: image → model (usually a CNN) → predicted class label.', 'One class per image: softmax over the classes. Several at once: one sigmoid per class.']
    },
    'o4-augment': {
      need: 'Understand why images are augmented during training, and know the common transformations: flipping, cropping, rotation, scaling and adding noise.',
      recall: ['Makes new training images from old ones: flip, crop, rotate, scale, add noise.', 'Improves generalisation and reduces overfitting. Apply it to training data only, never to the test set.']
    }
  };
})();

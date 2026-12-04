/* IOAI 2027 dashboard: curriculum map.
   Lesson text lives in data/lessons-*.js. This file holds the structure only.

   pri  E = Essential: in the national Round 1 syllabus, or needed to understand a Round 1 topic
        I = Important: in the official IOAI 2026 syllabus but not in Round 1, or maths behind such a topic
        O = Optional enrichment: not in the IOAI 2026 syllabus
   cat  the official IOAI 2026 category: Theory, Practice or Both.
        "Supporting" means the topic is not a single syllabus line (a heading, a prerequisite or enrichment).
   syl  the syllabus line the topic maps to, or what it supports
   r1   true when the topic appears in the national Round 1 syllabus
   mins estimated study time, diff difficulty 1-3, res resource ids from data/resources.js */
(function () {
  'use strict';
  const IOAI = window.IOAI = window.IOAI || {};
  IOAI.LESSONS = IOAI.LESSONS || {};
  IOAI.addLessons = o => Object.assign(IOAI.LESSONS, o);
  IOAI.PRI = { E: 'Essential', I: 'Important', O: 'Optional' };

  IOAI.LEVELS = [
    { n: 0, short: 'AI basics', name: 'Understanding artificial intelligence', area: 'ml', blurb: 'The words and ideas everything else is built on.' },
    { n: 1, short: 'ML foundations', name: 'Foundations of machine learning', area: 'ml', blurb: 'Classical machine learning, data handling, evaluation and the Python tools: syllabus section 1 and Round 1 topics 1 to 3.' },
    { n: 2, short: 'Maths for AI', name: 'Mathematics for artificial intelligence', area: 'math', blurb: 'Algebra, linear algebra, probability and calculus, with every symbol explained.' },
    { n: 3, short: 'Deep learning', name: 'Deep learning foundations', area: 'dl', blurb: 'Syllabus section 2 and Round 1 topic 4.' },
    { n: 4, short: 'Computer vision', name: 'Computer vision', area: 'cv', blurb: 'Syllabus section 3 and Round 1 topic 5.' },
    { n: 5, short: 'NLP and audio', name: 'Natural language processing and audio', area: 'nlp', blurb: 'Syllabus section 4.' },
    { n: 6, short: 'Reinforcement learning', name: 'Reinforcement learning (optional)', area: 'rl', optional: true, blurb: 'Not in the IOAI 2026 syllabus. Enrichment only.' },
    { n: 7, short: 'Advanced', name: 'Advanced AI and model understanding', area: 'dl', blurb: 'Practice-level syllabus topics, plus clearly marked enrichment.' }
  ];
  IOAI.AREAS = [
    { id: 'math', name: 'Mathematics', color: 'sky' },
    { id: 'ml', name: 'Machine learning', color: 'mint' },
    { id: 'dl', name: 'Deep learning', color: 'coral' },
    { id: 'cv', name: 'Computer vision', color: 'yellow' },
    { id: 'nlp', name: 'NLP and audio', color: 'cream' }
  ];

  const topics = [];
  const T = (id, level, group, title, o) => topics.push({
    id, level, group, title, covers: o.c || '', pri: o.p, cat: o.k || 'Supporting', syl: o.s || '',
    r1: !!o.r, mins: o.m || 30, diff: o.d || 1, res: o.res || []
  });
  const PRE = 'Prerequisite for every syllabus topic';
  const NOT = 'Not in the IOAI 2026 syllabus';

  /* Level 0 */
  let g = 'What AI is';
  T('intelligence', 0, g, 'What is intelligence?', { p: 'E', s: PRE, m: 25, res: ['elements-ai', 'google-mlcc'] });
  T('what-is-ai', 0, g, 'What is artificial intelligence?', { p: 'E', s: PRE, m: 25, res: ['elements-ai', 'google-mlcc'] });
  T('what-is-ml', 0, g, 'What is machine learning?', { p: 'E', s: PRE, m: 30, res: ['elements-ai', 'cb-ml', 'google-mlcc'] });
  T('what-is-dl', 0, g, 'What is deep learning?', { c: 'Deep learning, and the difference between AI, ML and DL', p: 'E', s: PRE, m: 30, res: ['3b1b-nn', 'campusx-dl', 'elements-ai'] });
  g = 'The vocabulary of machine learning';
  T('model', 0, g, 'What is a model?', { p: 'E', s: PRE, m: 25, res: ['cb-ml', 'google-mlcc'] });
  T('algorithm', 0, g, 'What is an algorithm?', { p: 'E', s: PRE, m: 30, res: ['cb-ml', 'google-mlcc'] });
  T('data', 0, g, 'Data and datasets', { c: 'What is data? What are datasets?', p: 'E', s: PRE, m: 30, res: ['cb-pandas', 'elements-ai', 'google-mlcc'] });
  T('features-labels', 0, g, 'Features and labels', { c: 'What are features? What are labels?', p: 'E', s: PRE, m: 25, res: ['cb-ml', 'google-mlcc'] });
  T('params-hyper', 0, g, 'Parameters and hyperparameters', { c: 'What are parameters? What are hyperparameters?', p: 'E', s: PRE, m: 30, d: 2, res: ['cb-ml', 'statquest'] });
  T('train-infer', 0, g, 'Training and inference', { c: 'What is training? What is inference?', p: 'E', s: PRE, m: 30, res: ['cb-ml', 'pt-zero'] });
  T('learn-patterns', 0, g, 'How do computers learn patterns?', { p: 'E', s: PRE, m: 35, d: 2, res: ['3b1b-nn', 'statquest', 'google-mlcc'] });

  /* Level 1 */
  g = 'Kinds of learning';
  T('supervised', 1, g, 'Supervised learning', { p: 'E', s: '1 · Supervised Learning (topic heading)', r: 1, m: 30, res: ['cb-ml', 'statquest'] });
  T('unsupervised', 1, g, 'Unsupervised learning', { p: 'E', s: '1 · Unsupervised Learning (topic heading)', r: 1, m: 30, res: ['cb-ml', 'statquest'] });
  T('rl-intro', 1, g, 'Reinforcement learning: a first look', { p: 'O', s: NOT, m: 30, res: ['elements-ai'] });
  T('classification', 1, g, 'Classification', { p: 'E', s: 'Supports 1 · Supervised Learning (logistic regression, K-NN, trees, SVM)', r: 1, m: 30, res: ['cb-ml', 'statquest'] });
  T('regression', 1, g, 'Regression', { p: 'E', s: 'Supports 1 · Supervised Learning (linear regression)', r: 1, m: 30, res: ['cb-ml', 'statquest'] });
  T('clustering', 1, g, 'Clustering', { p: 'E', s: 'Supports 1 · Unsupervised Learning (K-means, DBSCAN, hierarchical)', r: 1, m: 30, res: ['cb-ml', 'statquest'] });
  g = 'Data and evaluation';
  T('splits', 1, g, 'Training, validation and test sets', { c: 'Training datasets, validation datasets, test datasets', p: 'E', k: 'Practice', s: '1 · Data Science Fundamentals · Data Processing (train/validation/test splitting)', r: 1, m: 35, res: ['cb-ml', 'mlu'] });
  T('preprocessing', 1, g, 'Data preprocessing', { c: 'Missing values, imputation, encoding, padding, basic augmentation', p: 'I', k: 'Practice', s: '1 · Data Science Fundamentals · Data Processing', m: 40, d: 2, res: ['cb-pandas', 'hf-nlp'] });
  T('scaling', 1, g, 'Normalization and standardization', { p: 'I', k: 'Practice', s: '1 · Data Processing (normalization and standardization)', m: 30, res: ['cb-ml', 'sklearn-guide'] });
  T('feature-eng', 1, g, 'Feature engineering', { c: 'One-hot encoding, statistical features, sliding windows, pooling, embeddings', p: 'I', k: 'Practice', s: '1 · Data Science Fundamentals · Feature Engineering', m: 40, d: 2, res: ['cb-ml', 'cb-pandas'] });
  T('fit', 1, g, 'Overfitting, underfitting and generalization', { p: 'E', k: 'Theory', s: '1 · Data Science Fundamentals · Underfitting, Overfitting', r: 1, m: 35, d: 2, res: ['statquest', 'mlu'] });
  T('bias-variance', 1, g, 'Bias and variance', { p: 'E', s: 'Supports 1 · Underfitting, Overfitting (Theory)', r: 1, m: 35, d: 2, res: ['statquest', 'mlu'] });
  T('leakage', 1, g, 'Data leakage', { p: 'E', s: 'Supports 1 · Data Processing and Cross-Validation', r: 1, m: 30, d: 2, res: ['cb-ml', 'sklearn-guide'] });
  T('cv', 1, g, 'Cross-validation', { p: 'I', k: 'Practice', s: '1 · Data Science Fundamentals · Cross-Validation', m: 35, d: 2, res: ['cb-ml', 'statquest', 'mlu'] });
  T('metrics', 1, g, 'Accuracy, precision, recall and F1', { c: 'Model evaluation metrics', p: 'E', k: 'Both', s: '1 · Data Science Fundamentals · Model Evaluation Metrics', r: 1, m: 40, d: 2, res: ['statquest', 'mlu', 'cb-ml'] });
  T('roc', 1, g, 'Confusion matrix, ROC curve and AUC', { p: 'E', k: 'Both', s: '1 · Data Science Fundamentals · Confusion Matrix and ROC Curves', r: 1, m: 40, d: 3, res: ['statquest', 'mlu'] });
  T('tuning', 1, g, 'Hyperparameter tuning', { c: 'Grid search, random search, validation curves', p: 'I', k: 'Practice', s: '1 · Data Science Fundamentals · Hyperparameter Tuning', m: 35, d: 2, res: ['cb-ml', 'sklearn-guide'] });
  g = 'Algorithms';
  T('linreg', 1, g, 'Linear regression', { p: 'E', k: 'Both', s: '1 · Supervised Learning · Linear Regression', r: 1, m: 45, d: 2, res: ['cb-ml', 'statquest', 'mlu'] });
  T('logreg', 1, g, 'Logistic regression', { p: 'E', k: 'Both', s: '1 · Supervised Learning · Logistic Regression', r: 1, m: 45, d: 2, res: ['cb-ml', 'statquest', 'mlu'] });
  T('reg-l1l2', 1, g, 'L1 and L2 regularization', { p: 'E', k: 'Both', s: '1 · Supervised Learning · L1 & L2 Regularization', r: 1, m: 40, d: 3, res: ['statquest', 'cb-ml'] });
  T('knn', 1, g, 'K-nearest neighbors', { p: 'E', k: 'Both', s: '1 · Supervised Learning · K-Nearest Neighbors', r: 1, m: 35, d: 1, res: ['cb-ml', 'statquest'] });
  T('trees', 1, g, 'Decision trees', { p: 'E', k: 'Both', s: '1 · Supervised Learning · Decision Trees', r: 1, m: 45, d: 2, res: ['cb-ml', 'statquest', 'r2d3'] });
  T('forests', 1, g, 'Random forests and bagging', { p: 'E', k: 'Practice', s: '1 · Supervised Learning · Model Ensembles (Bagging, Random Forest)', r: 1, m: 40, d: 2, res: ['cb-ml', 'statquest', 'mlu'] });
  T('boosting', 1, g, 'Gradient boosting', { p: 'E', k: 'Practice', s: '1 · Supervised Learning · Model Ensembles (Gradient Boosting)', r: 1, m: 45, d: 3, res: ['statquest', 'cb-ml'] });
  T('svm', 1, g, 'Support vector machines', { p: 'E', k: 'Both', s: '1 · Supervised Learning · Support Vector Machines', r: 1, m: 45, d: 3, res: ['cb-ml', 'statquest'] });
  T('naive-bayes', 1, g, 'Naive Bayes', { p: 'O', s: NOT, m: 35, d: 2, res: ['statquest', 'cb-ml'] });
  T('kmeans', 1, g, 'K-means clustering', { p: 'E', k: 'Both', s: '1 · Unsupervised Learning · K-Means Clustering', r: 1, m: 40, d: 2, res: ['cb-ml', 'statquest'] });
  T('pca', 1, g, 'Principal component analysis', { c: 'PCA: dimensionality reduction by directions of maximum variance', p: 'E', k: 'Both', s: '1 · Unsupervised Learning · Principal Component Analysis', r: 1, m: 45, d: 3, res: ['statquest', 'cb-ml', '3b1b-la'] });
  T('other-unsup', 1, g, 't-SNE, UMAP, DBSCAN and hierarchical clustering', { c: 'Also spectral clustering. Round 1 needs recognition only.', p: 'E', k: 'Practice', s: '1 · Unsupervised Learning · t-SNE, UMAP; DBSCAN, Hierarchical & Spectral Clustering', r: 1, m: 35, d: 2, res: ['statquest', 'sklearn-guide'] });
  g = 'Python tools';
  T('python', 1, g, 'Python basics for machine learning', { c: 'Loops, functions, classes and OOP', p: 'E', k: 'Practice', s: '1 · Programming Fundamentals · Python Basics', r: 1, m: 45, d: 1, res: ['cb-python'] });
  T('numpy-pandas', 1, g, 'NumPy and Pandas', { c: 'Arrays, vectorized maths, Series and DataFrames', p: 'E', k: 'Practice', s: '1 · Programming Fundamentals · NumPy and Pandas for Data Handling', r: 1, m: 45, d: 2, res: ['cb-numpy', 'cb-pandas'] });
  T('plots', 1, g, 'Matplotlib and Seaborn', { p: 'I', k: 'Practice', s: '1 · Programming Fundamentals · Matplotlib and Seaborn for Visualization', m: 35, d: 1, res: ['cb-matplotlib', 'seaborn'] });
  T('sklearn', 1, g, 'Scikit-learn', { c: 'The fit/predict API, pipelines and model selection', p: 'E', k: 'Practice', s: '1 · Programming Fundamentals · Scikit-learn for ML (Round 1: theory only)', r: 1, m: 40, d: 2, res: ['cb-ml', 'sklearn-guide'] });
  T('pytorch', 1, g, 'PyTorch, tensors, CPU and GPU', { c: 'PyTorch basics, tensor manipulation, training on CPU and GPU', p: 'E', k: 'Practice', s: '1 · Programming Fundamentals · PyTorch Basics; Tensor Manipulation; Training Models on CPU and GPU', r: 1, m: 45, d: 2, res: ['pt-zero', 'campusx-pt'] });

  /* Level 2 */
  const SUP = s => 'Supports ' + s;
  g = 'Algebra';
  T('algebra', 2, g, 'Variables, expressions and equations', { p: 'E', s: SUP('every formula in the syllabus'), m: 30, res: ['ka-algebra'] });
  T('functions', 2, g, 'Functions', { p: 'E', s: SUP('models as functions: every syllabus model'), m: 30, res: ['ka-algebra', '3b1b-calc'] });
  T('exp-log', 2, g, 'Exponents and logarithms', { p: 'E', s: SUP('sigmoid, softmax and cross-entropy'), m: 40, d: 2, res: ['ka-algebra'] });
  T('sums', 2, g, 'Summation notation', { p: 'E', s: SUP('loss functions and evaluation metrics'), m: 30, res: ['ka-algebra'] });
  g = 'Linear algebra';
  T('vectors', 2, g, 'Scalars and vectors', { p: 'E', s: SUP('features, embeddings and tensors'), m: 35, res: ['3b1b-la', 'ka-linalg'] });
  T('matrices', 2, g, 'Matrices and their dimensions', { c: 'Matrices, matrix dimensions', p: 'E', s: SUP('data matrices, layers and tensors'), m: 30, res: ['3b1b-la', 'ka-linalg'] });
  T('mat-add', 2, g, 'Matrix addition and scalar multiplication', { p: 'I', s: SUP('neural network layers and updates'), m: 25, res: ['ka-linalg'] });
  T('dot', 2, g, 'Dot products', { p: 'E', s: SUP('neurons, linear models, attention and embedding similarity'), m: 35, d: 2, res: ['3b1b-la', 'ka-linalg'] });
  T('matmul', 2, g, 'Matrix multiplication', { p: 'E', s: SUP('layers, batches and tensor manipulation'), m: 40, d: 2, res: ['3b1b-la', 'ka-linalg'] });
  T('transpose', 2, g, 'Transpose and identity matrices', { c: 'Transpose, identity matrices', p: 'I', s: SUP('the normal equation, attention and PCA'), m: 30, d: 2, res: ['ka-linalg'] });
  T('norms', 2, g, 'Norms and distances', { p: 'E', s: SUP('K-NN, K-means and L1/L2 regularization'), m: 35, d: 2, res: ['ka-linalg', 'mml-book'] });
  T('eigen', 2, g, 'Eigenvalues and eigenvectors', { p: 'I', s: SUP('principal component analysis'), m: 45, d: 3, res: ['3b1b-la', 'mit-1806'] });
  g = 'Probability and statistics';
  T('prob', 2, g, 'Probability', { p: 'E', s: SUP('logistic regression outputs and classification'), m: 30, res: ['seeing-theory', 'ka-stats'] });
  T('cond-prob', 2, g, 'Conditional probability and independent events', { c: 'Conditional probability, independent events', p: 'I', s: SUP('Bayes’ theorem and evaluation metrics'), m: 35, d: 2, res: ['seeing-theory', 'ka-stats'] });
  T('bayes', 2, g, 'Bayes’ theorem', { p: 'I', s: SUP('precision, recall and probabilistic classifiers'), m: 40, d: 2, res: ['seeing-theory', 'statquest'] });
  T('rv-dist', 2, g, 'Random variables and probability distributions', { p: 'I', s: SUP('loss functions and data understanding'), m: 35, d: 2, res: ['seeing-theory', 'ka-stats'] });
  T('mean-median', 2, g, 'Mean and median', { p: 'E', s: SUP('imputation, pooling and statistical features'), m: 25, res: ['ka-stats', 'statquest'] });
  T('var-sd', 2, g, 'Variance and standard deviation', { p: 'E', s: SUP('standardization, PCA and bias/variance'), m: 30, res: ['ka-stats', 'statquest'] });
  T('expected', 2, g, 'Expected value', { p: 'I', s: SUP('loss functions and model evaluation'), m: 30, d: 2, res: ['seeing-theory', 'ka-stats'] });
  T('normal', 2, g, 'The normal distribution', { p: 'I', s: SUP('standardization, noise and weight initialization'), m: 30, d: 2, res: ['seeing-theory', 'statquest'] });
  T('entropy', 2, g, 'Entropy', { p: 'I', s: SUP('decision tree splits and cross-entropy loss'), m: 40, d: 3, res: ['statquest'] });
  g = 'Calculus and optimization';
  T('limits', 2, g, 'Limits', { p: 'I', s: SUP('derivatives and gradient descent'), m: 30, d: 2, res: ['3b1b-calc', 'ka-calc'] });
  T('derivatives', 2, g, 'Derivatives', { p: 'E', s: SUP('gradient descent and backpropagation'), m: 40, d: 2, res: ['3b1b-calc', 'ka-calc'] });
  T('partials', 2, g, 'Partial derivatives', { p: 'E', s: SUP('gradients of models with many parameters'), m: 35, d: 2, res: ['ka-mvc', '3b1b-calc'] });
  T('chain', 2, g, 'The chain rule', { p: 'E', s: SUP('2 · Neural Networks · Backpropagation (Both)'), r: 1, m: 40, d: 3, res: ['3b1b-calc', '3b1b-nn'] });
  T('gradients', 2, g, 'Gradients', { p: 'E', s: SUP('2 · Neural Networks · Gradient Descent (Both)'), r: 1, m: 35, d: 2, res: ['ka-mvc', '3b1b-nn'] });
  T('gd', 2, g, 'Gradient descent and learning rates', { c: 'Gradient descent, learning rates', p: 'E', k: 'Both', s: '2 · Neural Networks · Gradient Descent; Convergence and Learning Rates', r: 1, m: 45, d: 2, res: ['3b1b-nn', 'statquest', 'campusx-dl'] });
  T('optimization', 2, g, 'Optimization', { c: 'Minima, convexity, local minima, the loss landscape', p: 'I', s: SUP('every training procedure in the syllabus'), m: 35, d: 3, res: ['mml-book', '3b1b-nn'] });

  /* Levels 3 to 7. Level 3 lessons are written (data/lessons-level3-*.js); 4 to 7 are still outlines */
  const O = (id, level, group, title, c, p, k, s, r) => T(id, level, group, title, { c, p, k, s, r, m: 45, d: 2, res: OUTRES[id.slice(0, 2)] || [] });
  const OUTRES = { o3: ['campusx-dl', '3b1b-nn', 'pt-zero'], o4: ['pt-zero', 'hf-learn', 'zero-gans'], o5: ['hf-nlp', 'illus-transformer', 'sq-attention'], o6: ['elements-ai'], o7: ['hf-finetune', 'zero-gans', 'hf-diffusion'] };

  g = 'Neurons and networks';
  O('o3-neurons', 3, g, 'Neural networks and artificial neurons', 'What neural networks are; biological inspiration vs artificial neurons; weights and biases', 'E', 'Supporting', '2 · Neural Networks (topic heading)', 1);
  O('o3-perceptron', 3, g, 'Perceptrons', 'The perceptron and its limits (XOR)', 'E', 'Both', '2 · Neural Networks · Perceptron Basics', 1);
  O('o3-activation', 3, g, 'Activation functions', 'Sigmoid, ReLU, tanh and softmax', 'E', 'Both', '2 · Neural Networks · Activation Functions (ReLU, Sigmoid, Tanh)', 1);
  O('o3-forward', 3, g, 'Forward propagation', 'How an input flows through the layers', 'E', 'Supporting', 'Supports 2 · Multi-Layer Perceptrons and Backpropagation', 1);
  O('o3-loss', 3, g, 'Loss functions', 'Mean squared error, mean absolute error, cross-entropy', 'E', 'Both', '2 · Neural Networks · Loss Functions (MSE, MAE, Cross Entropy)', 1);
  O('o3-backprop', 3, g, 'Backpropagation', 'The chain rule inside a network', 'E', 'Both', '2 · Neural Networks · Backpropagation', 1);
  O('o3-mlp', 3, g, 'Multi-layer perceptrons', 'Fully connected networks', 'E', 'Both', '2 · Deep Learning · Multi-Layer Perceptrons', 1);
  O('o3-embed', 3, g, 'Embeddings for text, images and audio', 'Dense vectors that capture similarity', 'E', 'Both', '2 · Deep Learning · Data Embeddings', 1);
  g = 'Training networks';
  O('o3-sgd', 3, g, 'Gradient descent, SGD and mini-batches', 'Epochs, batches, stochastic and mini-batch gradient descent', 'E', 'Both', '2 · Deep Learning · SGD, Mini-Batch Gradient Descent', 1);
  O('o3-lr', 3, g, 'Learning rates and convergence', 'Why training diverges or stalls', 'E', 'Practice', '2 · Deep Learning · Convergence and Learning Rates', 1);
  O('o3-optim', 3, g, 'Optimizers: momentum, Adam and AdamW', 'Adaptive optimizers and when to use them', 'E', 'Practice', '2 · Deep Learning · Momentum Methods (Adam, AdamW)', 1);
  O('o3-reg', 3, g, 'Dropout, early stopping and weight decay', 'Regularization for neural networks', 'E', 'Practice', '2 · Deep Learning · Regularization', 1);
  O('o3-init', 3, g, 'Weight initialization', 'Why weights must not start identical', 'E', 'Practice', '2 · Deep Learning · Weight Initialization', 1);
  O('o3-bn', 3, g, 'Batch normalization', 'Normalizing layer inputs during training', 'E', 'Practice', '2 · Deep Learning · Batch Normalization', 1);

  g = 'Images as data';
  O('o4-pixels', 4, g, 'How computers represent images', 'Pixels, RGB channels and image tensors', 'E', 'Supporting', 'Supports 3 · Convolutional Layers', 0);
  O('o4-prep', 4, g, 'Image preprocessing and patching', 'Resizing, normalizing and cutting images into patches', 'I', 'Practice', '1 · Data Processing (patching for images)', 0);
  g = 'Convolutional networks';
  O('o4-conv', 4, g, 'Convolution, filters and feature maps', 'Kernels, stride and padding', 'E', 'Both', '3 · Fundamentals · Convolutional Layers', 1);
  O('o4-pool', 4, g, 'Pooling', 'Max pooling and average pooling', 'E', 'Both', '2 · Deep Learning · Pooling Techniques (Max, Average)', 1);
  O('o4-cnn', 4, g, 'CNN architecture', 'How early and deep layers learn different features', 'E', 'Supporting', 'Supports 3 · Convolutional Layers and Image Classification', 1);
  O('o4-classify', 4, g, 'Image classification', 'From image to model to class label', 'E', 'Practice', '3 · Image Classification', 1);
  O('o4-augment', 4, g, 'Image augmentation', 'Flipping, cropping, rotation, scaling and noise', 'E', 'Practice', '3 · Image Augmentation', 1);
  O('o4-pretrained', 4, g, 'Transfer learning and pretrained encoders', 'ResNet and feature extraction', 'I', 'Practice', '3 · Pre-trained Vision Encoders (e.g. ResNet)', 0);
  g = 'Beyond classification';
  O('o4-detect', 4, g, 'Object detection', 'YOLO, SSD and DETR', 'I', 'Practice', '3 · Object Detection (YOLO, SSD, DETR)', 0);
  O('o4-segment', 4, g, 'Image segmentation', 'U-Net and pixel-level labels', 'I', 'Practice', '3 · Image Segmentation (U-Net)', 0);
  O('o4-eval', 4, g, 'Vision metrics', 'Precision, recall and intersection over union', 'I', 'Supporting', 'Supports 3 · Object Detection and Image Segmentation', 0);
  O('o4-gan', 4, g, 'Generating images with GANs', 'Generator and discriminator', 'I', 'Practice', '3 · Generating Images with GANs', 0);
  O('o4-ssl', 4, g, 'Self-supervised learning for vision', 'Learning features without labels', 'I', 'Practice', '3 · Self-Supervised Learning for Vision', 0);
  O('o4-clip', 4, g, 'Vision-text encoders: CLIP', 'Matching images and text', 'I', 'Practice', '3 · Vision-text encoders (e.g. CLIP)', 0);
  O('o4-diffusion', 4, g, 'Diffusion models', 'Generating images by removing noise', 'I', 'Practice', '3 · Diffusion Models', 0);

  g = 'Text as data';
  O('o5-intro', 5, g, 'What is NLP?', 'Language tasks and why text is hard', 'I', 'Supporting', 'Supports 4 · NLP', 0);
  O('o5-token', 5, g, 'Tokenization and vocabulary', 'Text preprocessing, tokens and vocabulary building', 'I', 'Practice', '1 · Data Processing (tokenization and vocabulary building)', 0);
  O('o5-embed', 5, g, 'Word embeddings and semantic similarity', 'Word2Vec and similarity in vector space', 'E', 'Both', '2 · Deep Learning · Data Embeddings', 1);
  O('o5-rnn', 5, g, 'Recurrent networks and LSTMs', 'Processing sequences step by step', 'O', 'Supporting', NOT, 0);
  g = 'Transformers';
  O('o5-attention', 5, g, 'Attention and self-attention', 'Queries, keys and values', 'I', 'Both', '2 · Deep Learning · Attention Mechanism', 0);
  O('o5-position', 5, g, 'Positional encoding', 'Giving a transformer a sense of order', 'I', 'Supporting', 'Supports 2 · Transformers', 0);
  O('o5-transformer', 5, g, 'The transformer architecture', 'Encoders and decoders', 'I', 'Both', '2 · Deep Learning · Transformers (theory for text and image)', 0);
  O('o5-bert', 5, g, 'BERT and pretrained text encoders', 'Encoder-only models', 'I', 'Both', '4 · NLP · Pre-trained Text Encoders (e.g. BERT)', 0);
  O('o5-lm', 5, g, 'GPT and language modelling', 'Next-token prediction', 'I', 'Both', '4 · NLP · Language Modeling', 0);
  O('o5-plm', 5, g, 'Large language models in practice', 'Open-source and API-based models, context windows, inference', 'I', 'Practice', '4 · NLP · Pre-trained Language Models', 0);
  O('o5-textclf', 5, g, 'Text classification', 'Sentiment, topics and spam', 'I', 'Practice', '4 · NLP · Text Classification', 0);
  O('o5-encdec', 5, g, 'Encoder-decoder models', 'Machine translation and vision-language models', 'I', 'Practice', '4 · NLP · Encoder-Decoder Models', 0);
  g = 'Audio';
  O('o5-hubert', 5, g, 'Pretrained audio encoders: HuBERT', 'Speech representations', 'I', 'Practice', '4 · Audio Processing · Pre-trained Audio Encoders: HuBERT', 0);
  O('o5-audio', 5, g, 'Audio models: Whisper, Qwen-Audio, Voxtral', 'Transcription and audio understanding', 'I', 'Practice', '4 · Audio Processing · Audio Models', 0);

  g = 'Reinforcement learning (optional)';
  O('o6-basics', 6, g, 'Agents, environments, states, actions and rewards', 'The reinforcement learning loop', 'O', 'Supporting', NOT, 0);
  O('o6-policy', 6, g, 'Policies, value functions and Q-functions', 'What an agent learns', 'O', 'Supporting', NOT, 0);
  O('o6-mdp', 6, g, 'Markov decision processes', 'The maths of sequential decisions', 'O', 'Supporting', NOT, 0);
  O('o6-explore', 6, g, 'Exploration vs exploitation', 'Trying new actions or using known good ones', 'O', 'Supporting', NOT, 0);
  O('o6-qlearn', 6, g, 'Q-learning and Bellman equations', 'Learning action values', 'O', 'Supporting', NOT, 0);
  O('o6-dqn', 6, g, 'Deep Q-networks', 'Q-learning with neural networks', 'O', 'Supporting', NOT, 0);
  O('o6-pg', 6, g, 'Policy gradients and PPO', 'Learning the policy directly', 'O', 'Supporting', NOT, 0);

  g = 'Syllabus practice topics';
  O('o7-ae', 7, g, 'Autoencoders', 'Encoders, decoders and reconstruction', 'I', 'Practice', '2 · Deep Learning · Autoencoders', 0);
  O('o7-finetune', 7, g, 'Fine-tuning: full and parameter-efficient', 'Transfer learning, LoRA', 'I', 'Practice', '2 · Deep Learning · Model Finetuning', 0);
  O('o7-eval', 7, g, 'Model evaluation in depth', 'Choosing metrics, error analysis', 'I', 'Supporting', 'Supports 1 · Model Evaluation Metrics', 0);
  O('o7-hpo', 7, g, 'Hyperparameter optimization', 'Search strategies at scale', 'I', 'Practice', '1 · Data Science Fundamentals · Hyperparameter Tuning', 0);
  O('o7-ensemble', 7, g, 'Ensemble learning in depth', 'Stacking and blending', 'I', 'Practice', '1 · Supervised Learning · Model Ensembles', 0);
  O('o7-ssl', 7, g, 'Self-supervised and contrastive learning', 'Representation learning without labels', 'I', 'Practice', '3 · Self-Supervised Learning for Vision', 0);
  g = 'Enrichment (not in the syllabus)';
  O('o7-repr', 7, g, 'Representation learning', 'What makes a good learned representation', 'O', 'Supporting', NOT, 0);
  O('o7-generative', 7, g, 'Generative models: an overview', 'How GANs, VAEs and diffusion models compare', 'O', 'Supporting', NOT, 0);
  O('o7-vae', 7, g, 'Variational autoencoders', 'Probabilistic autoencoders', 'O', 'Supporting', NOT, 0);
  O('o7-interp', 7, g, 'Model interpretability', 'Explaining predictions', 'O', 'Supporting', NOT, 0);
  O('o7-complexity', 7, g, 'Computational complexity', 'Time and memory cost of models', 'O', 'Supporting', NOT, 0);
  O('o7-inference', 7, g, 'Efficient inference', 'Quantization, distillation, batching', 'O', 'Supporting', NOT, 0);

  IOAI.TOPICS = topics;

  /* Recommended learning path: maths is interleaved just before the ML topics that need it. */
  IOAI.ORDER = [
    'intelligence', 'what-is-ai', 'what-is-ml', 'what-is-dl', 'model', 'algorithm', 'data', 'features-labels', 'params-hyper', 'train-infer', 'learn-patterns',
    'algebra', 'functions', 'exp-log', 'sums',
    'supervised', 'classification', 'regression', 'unsupervised', 'clustering',
    'python', 'numpy-pandas', 'plots', 'sklearn',
    'splits', 'preprocessing', 'scaling', 'feature-eng',
    'vectors', 'matrices', 'mat-add', 'dot', 'matmul', 'transpose', 'norms',
    'mean-median', 'var-sd', 'prob', 'cond-prob', 'bayes', 'rv-dist', 'expected', 'normal',
    'fit', 'bias-variance', 'leakage', 'cv', 'metrics', 'roc',
    'limits', 'derivatives', 'partials', 'chain', 'gradients', 'gd', 'optimization',
    'linreg', 'logreg', 'reg-l1l2', 'knn', 'entropy', 'trees', 'forests', 'boosting', 'svm', 'kmeans', 'eigen', 'pca', 'other-unsup', 'tuning', 'pytorch',
    'naive-bayes', 'rl-intro'
  ].concat(topics.filter(t => t.level === 3).map(t => t.id), topics.filter(t => t.level === 4).map(t => t.id),
    topics.filter(t => t.level === 5).map(t => t.id), topics.filter(t => t.level === 7).map(t => t.id),
    topics.filter(t => t.level === 6).map(t => t.id));

  /* Suggested milestones. These are a study plan, not official dates. */
  IOAI.MILESTONES = [
    { date: '2026-12-13', title: 'Level 0 and algebra understood' },
    { date: '2027-01-10', title: 'Python tools, data handling and linear algebra understood' },
    { date: '2027-02-07', title: 'Round 1 topics 1 to 3 understood: classical ML and evaluation' },
    { date: '2027-02-19', title: 'Calculus and gradient descent understood' },
    { date: '2027-03-20', title: 'Back to full pace after the Important Exam' },
    { date: '2027-04-11', title: 'Deep learning (Level 3) understood: Round 1 topic 4' },
    { date: '2027-05-02', title: 'Computer vision practice (Level 4) done' },
    { date: '2027-05-23', title: 'NLP and audio practice (Level 5) done' },
    { date: '2027-06-06', title: 'Advanced syllabus topics (Level 7) done' },
    { date: '2027-06-27', title: 'Final mock competitions and past IOAI tasks done' },
    { date: '2027-07-03', title: 'Rest and travel to Singapore' }
  ];

  /* The official IOAI 2026 syllabus, line by line: [subtopic, category, in Round 1, topic ids that teach it] */
  IOAI.SYLLABUS = [
    { n: 1, name: 'Foundational Skills & Classical Machine Learning', topics: [
      ['Programming Fundamentals', [
        ['Python Basics (Loops, Functions, etc.)', 'Practice', 1, ['python']],
        ['NumPy and Pandas for Data Handling', 'Practice', 1, ['numpy-pandas']],
        ['Matplotlib and Seaborn for Visualization', 'Practice', 0, ['plots']],
        ['Scikit-learn for ML', 'Practice', 1, ['sklearn']],
        ['PyTorch Basics', 'Practice', 0, ['pytorch']],
        ['Tensor (Multi-dimensional Array) Manipulation', 'Practice', 0, ['pytorch', 'matmul']],
        ['Training Models on CPU and GPU', 'Practice', 1, ['pytorch']]]],
      ['Supervised Learning', [
        ['Linear Regression', 'Both', 1, ['linreg', 'regression']],
        ['Logistic Regression', 'Both', 1, ['logreg', 'classification']],
        ['L1 & L2 Regularization', 'Both', 1, ['reg-l1l2']],
        ['K-Nearest Neighbors (K-NN)', 'Both', 1, ['knn']],
        ['Decision Trees', 'Both', 1, ['trees']],
        ['Model Ensembles (Gradient Boosting, Bagging, Random Forest)', 'Practice', 1, ['forests', 'boosting']],
        ['Support Vector Machines (SVM)', 'Both', 1, ['svm']]]],
      ['Unsupervised Learning', [
        ['K-Means Clustering', 'Both', 1, ['kmeans', 'clustering']],
        ['Principal Component Analysis (PCA)', 'Both', 1, ['pca', 'eigen']],
        ['t-SNE, UMAP', 'Practice', 1, ['other-unsup']],
        ['DBSCAN, Hierarchical & Spectral Clustering', 'Practice', 1, ['other-unsup']]]],
      ['Data Science Fundamentals', [
        ['Model Evaluation Metrics (Accuracy, Precision, Recall, F1-Score, etc.)', 'Both', 1, ['metrics']],
        ['Underfitting, Overfitting', 'Theory', 1, ['fit', 'bias-variance']],
        ['Hyperparameter Tuning', 'Practice', 0, ['tuning']],
        ['Cross-Validation', 'Practice', 0, ['cv']],
        ['Confusion Matrix and ROC Curves', 'Both', 1, ['roc']],
        ['Feature Engineering', 'Practice', 0, ['feature-eng']],
        ['Data Processing', 'Practice', 1, ['splits', 'preprocessing', 'scaling', 'leakage']]]]
    ] },
    { n: 2, name: 'Neural Networks & Deep Learning', topics: [
      ['Neural Networks', [
        ['Perceptron Basics', 'Both', 1, ['o3-perceptron', 'o3-neurons']],
        ['Gradient Descent', 'Both', 1, ['gd', 'gradients']],
        ['Backpropagation', 'Both', 1, ['o3-backprop', 'chain']],
        ['Activation Functions (ReLU, Sigmoid, Tanh)', 'Both', 1, ['o3-activation']],
        ['Loss Functions (MSE, MAE, Cross Entropy, etc.)', 'Both', 1, ['o3-loss']]]],
      ['Deep Learning', [
        ['Multi-Layer Perceptrons (MLP)', 'Both', 1, ['o3-mlp', 'o3-forward']],
        ['Data Embeddings (text, image, audio)', 'Both', 1, ['o3-embed', 'o5-embed']],
        ['Pooling Techniques (Max, Average)', 'Both', 1, ['o4-pool']],
        ['Attention Mechanism', 'Both', 0, ['o5-attention']],
        ['Transformers (theory needed only for text and image)', 'Both', 0, ['o5-transformer', 'o5-position']],
        ['Autoencoders', 'Practice', 0, ['o7-ae']],
        ['SGD, Mini-Batch Gradient Descent', 'Both', 1, ['o3-sgd']],
        ['Momentum Methods (Adam, AdamW)', 'Practice', 1, ['o3-optim']],
        ['Convergence and Learning Rates', 'Practice', 1, ['o3-lr', 'gd']],
        ['Regularization: Dropout, Early Stopping, Weight Decay', 'Practice', 1, ['o3-reg']],
        ['Weight Initialization', 'Practice', 1, ['o3-init']],
        ['Batch Normalization', 'Practice', 1, ['o3-bn']],
        ['Model Finetuning (full and parameter-efficient)', 'Practice', 0, ['o7-finetune']]]]
    ] },
    { n: 3, name: 'Computer Vision', topics: [
      ['Fundamentals', [
        ['Convolutional Layers', 'Both', 1, ['o4-conv', 'o4-cnn', 'o4-pixels']],
        ['Image Classification', 'Practice', 1, ['o4-classify']],
        ['Object Detection (YOLO, SSD, DETR)', 'Practice', 0, ['o4-detect', 'o4-eval']],
        ['Image Segmentation (U-Net)', 'Practice', 0, ['o4-segment']],
        ['Pre-trained Vision Encoders (e.g. ResNet)', 'Practice', 0, ['o4-pretrained']],
        ['Image Augmentation', 'Practice', 1, ['o4-augment']],
        ['Generating Images with GANs', 'Practice', 0, ['o4-gan']],
        ['Self-Supervised Learning for Vision', 'Practice', 0, ['o4-ssl', 'o7-ssl']],
        ['Vision-text encoders (e.g. CLIP)', 'Practice', 0, ['o4-clip']],
        ['Diffusion Models', 'Practice', 0, ['o4-diffusion']]]]
    ] },
    { n: 4, name: 'Natural Language Processing & Audio', topics: [
      ['NLP', [
        ['Text Classification', 'Practice', 0, ['o5-textclf']],
        ['Pre-trained Text Encoders (e.g. BERT)', 'Both', 0, ['o5-bert']],
        ['Language Modeling', 'Both', 0, ['o5-lm']],
        ['Encoder-Decoder Models (e.g. for Machine Translation or Vision-Language Modeling)', 'Practice', 0, ['o5-encdec']],
        ['Pre-trained Language Models (open-source and API-based ones)', 'Practice', 0, ['o5-plm']]]],
      ['Audio Processing', [
        ['Pre-trained Audio Encoders: HuBERT', 'Practice', 0, ['o5-hubert']],
        ['Audio Models: Qwen-Audio, Whisper, Voxtral', 'Practice', 0, ['o5-audio']]]]
    ] }
  ];

  /* National Round 1 syllabus (section G of the brief), mapped to topics */
  IOAI.ROUND1 = [
    ['Topic 1: Python, its libraries, and CPU vs GPU', [['Python basics', 'python'], ['NumPy and Pandas', 'numpy-pandas'], ['Scikit-learn (theory only)', 'sklearn'], ['Training models on CPU and GPU', 'pytorch']]],
    ['Topic 2: Classical machine learning', [['Supervised learning', 'supervised'], ['Linear regression', 'linreg'], ['Logistic regression', 'logreg'], ['L1 and L2 regularization', 'reg-l1l2'], ['K-nearest neighbors', 'knn'], ['Decision trees', 'trees'], ['Model ensembles: bagging and random forests', 'forests'], ['Model ensembles: gradient boosting', 'boosting'], ['Support vector machines', 'svm'], ['Unsupervised learning', 'unsupervised'], ['K-means clustering', 'kmeans'], ['Principal component analysis', 'pca'], ['Other clustering methods (recognition only)', 'other-unsup']]],
    ['Topic 3: Data science and model evaluation', [['Training, validation and test sets', 'splits'], ['Accuracy, precision, recall, F1', 'metrics'], ['Confusion matrix, ROC and AUC', 'roc'], ['Underfitting and overfitting', 'fit'], ['Bias and variance', 'bias-variance']]],
    ['Topic 4: Neural networks and deep learning', [['Neural network basics', 'o3-neurons'], ['Perceptron', 'o3-perceptron'], ['Forward propagation', 'o3-forward'], ['Gradient descent', 'gd'], ['Backpropagation', 'o3-backprop'], ['Activation functions', 'o3-activation'], ['Loss functions', 'o3-loss'], ['Multi-layer perceptrons', 'o3-mlp'], ['Embeddings', 'o3-embed'], ['Pooling', 'o4-pool'], ['SGD and mini-batch gradient descent', 'o3-sgd'], ['Momentum methods', 'o3-optim'], ['Learning rate and convergence', 'o3-lr'], ['Regularization', 'o3-reg'], ['Weight initialization', 'o3-init'], ['Batch normalization', 'o3-bn']]],
    ['Topic 5: Computer vision', [['Convolutional layers', 'o4-conv'], ['Image classification', 'o4-classify'], ['Image augmentation', 'o4-augment']]]
  ];
})();

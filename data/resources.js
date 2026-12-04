/* Learning resources. src "guide" = from the IOAI 2027 resource guide in the brief;
   src "added" = added to cover topics the guide does not (mainly maths). lv: Beginner, Advanced or Official. */
(function () {
  'use strict';
  const IOAI = window.IOAI;
  const R = (t, u, lv, kind, src, note) => ({ t, u, lv, kind, src, note: note || '' });
  IOAI.RES = {
    'ioai-syllabus': R('Official IOAI 2026 syllabus (PDF)', 'https://ioai-official.org/wp-content/uploads/2025/10/Syllabus.pdf', 'Official', 'Syllabus', 'guide', 'The source of truth for every topic tag in this dashboard.'),
    'ioai-site': R('IOAI official website', 'https://ioai-official.org/', 'Official', 'Website', 'guide', 'Rules, news, past competitions and their tasks.'),
    'cb-python': R('Python Basics (codebasics)', 'https://www.youtube.com/playlist?list=PLeo1K3hjS3uv5U-Lmlnucd7gqF-3ehIh0', 'Beginner', 'Video playlist', 'guide', 'Loops, functions, OOP and core Python.'),
    'cb-numpy': R('NumPy tutorial (codebasics)', 'https://www.youtube.com/playlist?list=PLeo1K3hjS3uset9zIVzJWqplaWBiacTEU', 'Beginner', 'Video playlist', 'guide'),
    'cb-pandas': R('Pandas tutorial, 22 episodes (codebasics)', 'https://www.youtube.com/playlist?list=PLeo1K3hjS3uuASpe-1LjfG5f14Bnozjwy', 'Beginner', 'Video playlist', 'guide'),
    'cb-matplotlib': R('Matplotlib tutorial (codebasics)', 'https://www.youtube.com/playlist?list=PLeo1K3hjS3uu4Lr8_kro2AqaO6CFYgKOl', 'Beginner', 'Video playlist', 'guide'),
    'seaborn': R('Seaborn tutorial playlist', 'https://www.youtube.com/playlist?list=PLJIOr9Je9wzHT-ptgfelpt2Nyx4VGX_j9', 'Beginner', 'Video playlist', 'guide'),
    'cb-ml': R('Machine Learning Tutorial Python, 42 videos (codebasics)', 'https://www.youtube.com/playlist?list=PLeo1K3hjS3uvCeTYTeyfe0-rN5r8zn9rw', 'Beginner', 'Video playlist', 'guide', 'Regression, regularization, K-NN, trees, ensembles, SVM, K-means, PCA, metrics and tuning.'),
    'statquest': R('StatQuest with Josh Starmer', 'https://www.youtube.com/@statquest', 'Beginner', 'YouTube channel', 'guide', 'Short explainers. Search the channel for the topic name.'),
    'pt-zero': R('Learn PyTorch for Deep Learning: Zero to Mastery', 'https://youtu.be/V_xro1bcAuA', 'Beginner', 'Video course (26 h)', 'guide', 'Tensors, CPU/GPU code, workflow, classification, CNNs.'),
    'hf-nlp': R('Hugging Face NLP course', 'https://huggingface.co/learn/nlp-course/chapter1/1', 'Advanced', 'Course', 'guide', 'Tokenization, BERT, language models, encoder-decoder models.'),
    'campusx-dl': R('100 Days of Deep Learning (CampusX)', 'https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn', 'Beginner', 'Video playlist', 'guide', 'Perceptron to transformers, step by step.'),
    'campusx-pt': R('Practical Deep Learning using PyTorch (CampusX)', 'https://www.youtube.com/playlist?list=PLKnIA16_Rmvboy8bmDCjwNHgTaYH2puK7', 'Beginner', 'Video playlist', 'guide'),
    'sq-attention': R('StatQuest: Self-Attention, Clearly Explained', 'https://youtu.be/PSs6nxngL6k', 'Beginner', 'Video', 'guide'),
    'sq-transformer': R('StatQuest: Transformer Neural Networks, Clearly Explained', 'https://www.youtube.com/watch?v=zxQyTK8quyY', 'Beginner', 'Video', 'guide'),
    'illus-transformer': R('The Illustrated Transformer (Jay Alammar)', 'https://jalammar.github.io/illustrated-transformer/', 'Beginner', 'Article', 'guide'),
    'karpathy': R('Andrej Karpathy: Neural Networks, Zero to Hero', 'https://karpathy.ai/zero-to-hero.html', 'Advanced', 'Video course', 'guide', 'Builds backpropagation and a GPT-style model from scratch.'),
    'zero-gans': R('Deep Learning with PyTorch: Zero to GANs', 'https://www.youtube.com/watch?v=GIsg-ZUy0MY', 'Beginner', 'Video course', 'guide'),
    'hf-finetune': R('Hugging Face: fine-tuning a pretrained model', 'https://huggingface.co/docs/transformers/training', 'Advanced', 'Documentation', 'guide'),
    'hf-learn': R('Hugging Face courses (computer vision course)', 'https://huggingface.co/learn', 'Advanced', 'Course hub', 'guide'),
    'ultralytics': R('Ultralytics YOLO documentation', 'https://docs.ultralytics.com', 'Advanced', 'Documentation', 'guide'),
    'aladdin': R('Aladdin Persson (U-Net, GANs from scratch)', 'https://www.youtube.com/@AladdinPersson', 'Advanced', 'YouTube channel', 'guide'),
    'openai-clip': R('OpenAI: CLIP, connecting text and images', 'https://openai.com/research/clip', 'Advanced', 'Article', 'guide'),
    'hf-diffusion': R('Hugging Face diffusion models course', 'https://huggingface.co/learn/diffusion-course', 'Advanced', 'Course', 'guide'),
    'illus-bert': R('The Illustrated BERT (Jay Alammar)', 'https://jalammar.github.io/illustrated-bert/', 'Beginner', 'Article', 'guide'),
    'hf-audio': R('Hugging Face audio course', 'https://huggingface.co/learn/audio-course/chapter0/introduction', 'Advanced', 'Course', 'guide'),
    /* Added: not in the guide */
    'elements-ai': R('Elements of AI (University of Helsinki)', 'https://www.elementsofai.com/', 'Beginner', 'Free online course', 'added', 'A gentle, non-technical first course on what AI is.'),
    'google-mlcc': R('Google Machine Learning Crash Course', 'https://developers.google.com/machine-learning/crash-course', 'Beginner', 'Course', 'added'),
    'mlu': R('MLU-Explain: visual machine learning essays', 'https://mlu-explain.github.io/', 'Beginner', 'Interactive articles', 'added', 'Interactive explanations of regression, metrics, ROC, bias and variance, cross-validation.'),
    'r2d3': R('R2D3: A visual introduction to machine learning', 'http://www.r2d3.us/visual-intro-to-machine-learning-part-1/', 'Beginner', 'Interactive article', 'added'),
    'sklearn-guide': R('Scikit-learn user guide', 'https://scikit-learn.org/stable/user_guide.html', 'Advanced', 'Documentation', 'added'),
    '3b1b-la': R('3Blue1Brown: Essence of linear algebra', 'https://www.3blue1brown.com/topics/linear-algebra', 'Beginner', 'Video series', 'added'),
    '3b1b-calc': R('3Blue1Brown: Essence of calculus', 'https://www.3blue1brown.com/topics/calculus', 'Beginner', 'Video series', 'added'),
    '3b1b-nn': R('3Blue1Brown: Neural networks', 'https://www.3blue1brown.com/topics/neural-networks', 'Beginner', 'Video series', 'added', 'Gradient descent and backpropagation, visually.'),
    'ka-algebra': R('Khan Academy: Algebra 1', 'https://www.khanacademy.org/math/algebra', 'Beginner', 'Course with exercises', 'added'),
    'ka-linalg': R('Khan Academy: Linear algebra', 'https://www.khanacademy.org/math/linear-algebra', 'Beginner', 'Course with exercises', 'added'),
    'ka-stats': R('Khan Academy: Statistics and probability', 'https://www.khanacademy.org/math/statistics-probability', 'Beginner', 'Course with exercises', 'added'),
    'ka-calc': R('Khan Academy: Calculus 1', 'https://www.khanacademy.org/math/calculus-1', 'Beginner', 'Course with exercises', 'added'),
    'ka-mvc': R('Khan Academy: Multivariable calculus', 'https://www.khanacademy.org/math/multivariable-calculus', 'Advanced', 'Course with exercises', 'added'),
    'seeing-theory': R('Seeing Theory: probability, visually', 'https://seeing-theory.brown.edu/', 'Beginner', 'Interactive', 'added'),
    'mml-book': R('Mathematics for Machine Learning (free book)', 'https://mml-book.github.io/', 'Advanced', 'Book', 'added'),
    'mit-1806': R('MIT 18.06 Linear Algebra (Gilbert Strang)', 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/', 'Advanced', 'University lectures', 'added')
  };
})();

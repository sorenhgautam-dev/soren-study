/* Lesson format (all lesson files use it):
   s1 explain it like I'm new, s2 build the intuition, s3 a small example, m the maths, s5 technical detail, s6 real AI use.
   Each stage is a list of blocks: a string is a paragraph, "- " starts a bullet, {code: [lines]} is a code block.
   m = {p: blocks, f: [[formula, [[symbol, meaning], ...], name?], ...], ex: blocks (worked example)}.
   notes: write this down. traps: exam traps. terms: [term, definition].
   q1 simple quiz, q2 hard quiz: [question, [correct option first, other options...], explanation]. Options are shuffled on screen. */
IOAI.addLessons({
  "intelligence": {
    s1: ["Intelligence is the ability to use what you know to reach goals in situations you have not seen before. A student who can solve a new maths problem, not just repeat a worked example, is showing intelligence.",
      "Researchers usually break it into a few abilities: perceiving the world, learning from experience, reasoning, planning, using language, and adapting when things change."],
    s2: ["Compare a calculator with a doctor. The calculator follows fixed rules perfectly but cannot do anything it was not built for. A good doctor sees a patient with an unusual mix of symptoms and still reaches a sensible diagnosis by combining knowledge, experience and reasoning.",
      "So intelligence is less about knowing many facts and more about **generalising**: applying patterns learned from past cases to new ones. That word will come back again and again in machine learning."],
    s3: ["A spam filter with a fixed list of 100 banned phrases catches those emails and nothing else. A filter that learned from thousands of examples which word patterns tend to mean spam can also catch a new scam email it has never seen.",
      "The first filter only follows rules. The second shows a narrow kind of intelligence: it generalises from experience to new cases."],
    m: {
      p: ["A common working definition in machine learning, from Tom Mitchell, turns “learning from experience” into something you can measure."],
      f: [["A program learns from experience E for task T if its performance P on T improves with E", [["T", "the task, for example “sort emails into spam or not spam”"], ["P", "a performance measure, for example the share of emails sorted correctly"], ["E", "experience: the examples the program has seen"]], "Mitchell’s definition of learning"],
        ["accuracy = correct predictions ÷ total predictions", [["accuracy", "a common choice of P, between 0 and 1 (0% to 100%)"], ["correct predictions", "how many cases the program got right"], ["total predictions", "how many cases it was tested on"]], "Accuracy"]],
      ex: ["A spam filter is tested on the same 200 new emails after each round of training.", "After seeing 100 examples it sorts 130 correctly: accuracy = 130 ÷ 200 = 0.65.", "After 1,000 examples it sorts 176 correctly: accuracy = 176 ÷ 200 = 0.88.", "P rose from 0.65 to 0.88 as E grew, so by this definition the program learned."]
    },
    s5: ["AI research distinguishes **narrow** intelligence, skill at one task such as playing chess or recognising faces, from **general** intelligence, which would handle any intellectual task a person can. Every AI system that exists today is narrow, even very capable ones.",
      "Testing intelligence is hard. The Turing test asks whether a machine’s conversation can be told apart from a person’s, but passing it says little about reasoning. Modern AI is instead evaluated with benchmarks: fixed datasets with a clear performance measure, so different systems can be compared fairly.",
      "In machine learning the core question is always: how well does the system perform on data it has never seen? That is the measurable version of intelligence you will work with for the rest of this course."],
    s6: ["Every IOAI task is scored this way. You train a model on the data you are given, and it is judged on hidden test data. A model that memorises its training data but fails on new data scores badly, however clever it looks.",
      "Real products follow the same rule: a translation system, a medical image classifier or a fraud detector is only useful if it works on new inputs."],
    notes: ["Intelligence: using knowledge to reach goals in new situations.", "Learning (Mitchell): performance P on task T improves with experience E.", "Today’s AI is narrow: strong at specific tasks, not general.", "What counts is performance on unseen data: generalisation."],
    traps: ["Knowing many facts is not the same as intelligence; a lookup table is not intelligent.", "Doing well on examples already seen does not prove learning. Test on new examples."],
    terms: [["Generalisation", "performing well on new data, not just on the examples you learned from"], ["Narrow AI", "a system that is skilled at one specific task"]],
    q1: [["Which is the best short description of intelligence?", ["Using what you know to reach goals in new situations", "Storing as many facts as possible", "Following fixed rules quickly", "Being able to do arithmetic"], "Facts and rules help, but intelligence is about adapting to situations you have not met before."],
      ["In Mitchell’s definition, what is E?", ["The experience the program learns from", "The error of the program", "The equation it uses", "The final exam"], "E is experience: the examples or interactions the program learns from."],
      ["All AI systems that exist today are best described as…", ["Narrow", "General", "Conscious", "Rule-free"], "Even very capable systems are specialised; none has general, human-level intelligence across every task."]],
    q2: [["A filter sorts 150 of 200 test emails correctly before more training and 170 of 200 after. By how much did its accuracy rise?", ["10 percentage points", "20 percentage points", "0.2 percentage points", "15 percentage points"], "150/200 = 75% and 170/200 = 85%: a rise of 10 points."],
      ["A program scores 100% on the examples it trained on and 52% on new ones. What does this show?", ["It memorised rather than generalised", "It is generally intelligent", "Its task is too easy", "Its experience E was too large"], "Strong performance on seen data with poor performance on new data is memorisation, not useful learning."],
      ["Why are AI systems compared using fixed benchmark datasets?", ["So every system is measured on the same task with the same performance measure", "Because benchmarks prove general intelligence", "Because conversation tests are banned", "So the systems can train on the test data"], "A shared task and measure make results comparable. Training on the test data would make the comparison meaningless."]]
  },

  "what-is-ai": {
    s1: ["Artificial intelligence (AI) is the field of building computer systems that do tasks which normally need human intelligence: recognising speech, translating text, spotting objects in photos, playing games, recommending films.",
      "AI is a broad umbrella. Some AI systems are built from hand-written rules; most modern ones learn their behaviour from data."],
    s2: ["There are two broad ways to make a computer act intelligently. You can write the rules yourself: “if the email contains ‘lottery winner’, mark it as spam”. Or you can show the computer many labelled examples and let it work out the rules: this is machine learning.",
      "Rule-based systems are predictable and easy to explain but break when the world is messier than the rules. Learned systems cope with messy, varied data but need many examples and can be harder to explain. Modern AI mostly uses learning, sometimes with rules around it."],
    s3: ["A chess program from the 1990s searched millions of possible moves and scored each position with rules written by experts. A modern system such as AlphaZero learned how to score positions by playing millions of games against itself.",
      "Both are AI. The first relies on human-written knowledge; the second learns it from experience."],
    m: {
      p: ["Almost every AI system can be described as a function that maps an input to an output."],
      f: [["output = f(input)", [["input", "what the system receives, for example a photo or a sentence"], ["f", "the rule or model that turns the input into an output"], ["output", "what it produces, for example the label “cat” or a translated sentence"]], "AI as a function"],
        ["y = f(x)", [["x", "the input, written as numbers"], ["y", "the output"], ["f", "in rule-based AI, written by people; in machine learning, learned from data"]]]],
      ex: ["A rule-based thermostat: f(x) = “heater on” if the temperature x is below 19 °C, otherwise “heater off”. For x = 17 the output is “heater on”.", "A learned thermostat might discover from your habits that you like 21 °C on weekday evenings and 18 °C at night. It still computes y = f(x), but f was learned, and its input x now includes the time and day as well as the temperature."]
    },
    s5: ["Historically, AI went through phases: symbolic AI and expert systems (hand-written logic and rules), then statistical machine learning (models fitted to data), then deep learning (large neural networks trained on large datasets). Each is still used where it fits.",
      "AI systems are often grouped by what they do: perception (vision, speech), language (understanding and generating text), decision making and control (planning, games, robotics), and prediction from tabular data. IOAI covers mainly the learning-based parts: classical machine learning, neural networks, computer vision, and language and audio.",
      "Whatever the method, the engineering questions are the same: what is the input, what is the output, how is performance measured, and what data is available?"],
    s6: ["Your phone uses AI to unlock with your face, transcribe voice messages and suggest the next word as you type. Search engines rank pages with learned models, banks flag suspicious payments, and hospitals use image models to help read scans.",
      "In each case someone framed a task as input → output, chose a performance measure, and either wrote rules or, far more often today, trained a model."],
    notes: ["AI: systems that do tasks normally needing human intelligence.", "Two approaches: hand-written rules (symbolic AI) or learning from data (machine learning).", "Any AI system can be viewed as a function y = f(x).", "Modern AI is mostly machine learning and deep learning."],
    traps: ["AI is not the same as machine learning: ML is one part of AI.", "A rule-based system can still be AI; “AI” does not require learning."],
    terms: [["Symbolic AI", "AI built from hand-written rules and logic"], ["Expert system", "a rule-based program that encodes the knowledge of human experts"]],
    q1: [["Which task is a typical AI task?", ["Recognising speech", "Adding two numbers", "Saving a file", "Sorting names alphabetically"], "Speech recognition needs perception and pattern recognition; the others follow simple fixed procedures."],
      ["What is the main difference between rule-based AI and machine learning?", ["In machine learning the rules are learned from data", "Rule-based AI uses no computer", "Machine learning never makes mistakes", "Rule-based AI cannot produce outputs"], "Both produce outputs; the difference is whether people write the rules or the system learns them."],
      ["In y = f(x), what does x stand for?", ["The input", "The output", "The error", "The number of examples"], "x is the input and y is the output that f produces from it."]],
    q2: [["A spam filter blocks any email containing words from a fixed list typed in by an engineer. What is it?", ["A rule-based AI system", "A machine learning system", "A deep learning system", "Not a computer program"], "Its behaviour comes from hand-written rules, not from learning."],
      ["Why did learning-based AI largely replace hand-written rules for recognising photos?", ["Real images vary too much for people to write complete rules", "Rules cannot run on modern computers", "Learned systems need no data", "Rules are always slower"], "No one can write rules covering every lighting, angle and background; models learn these variations from examples."],
      ["Which question is NOT one of the four engineering questions for any AI system?", ["Which programming language its author prefers", "What is the input?", "How is performance measured?", "What data is available?"], "Input, output, performance measure and data shape every AI problem; the language is an implementation detail."]]
  },

  "what-is-ml": {
    s1: ["Machine learning (ML) is the part of AI where computers learn patterns from data instead of being given every rule. You show the program examples, it adjusts itself to fit them, and then it makes predictions for new cases.",
      "Show a program thousands of house sales with their size, location and price, and it can learn to estimate the price of a house it has never seen."],
    s2: ["Traditional programming takes rules and data and produces answers. Machine learning flips this: it takes data and the answers, and produces the rules, in the form of a model.",
      "A weather forecaster improves by comparing past forecasts with what actually happened and adjusting. An ML model does the same with numbers: it makes predictions, measures how wrong they are, and changes its internal settings to be less wrong next time."],
    s3: ["Three examples: 1 hour of study → score 50, 2 hours → 60, 3 hours → 70. A learning program notices that each extra hour adds 10 points and that 0 hours would give 40.",
      "It has learned the rule score = 10 × hours + 40 without you writing it. Asked about 5 hours, it predicts 10 × 5 + 40 = 90."],
    m: {
      p: ["Machine learning means choosing the function f, from a family of possible functions, that makes the smallest error on the examples."],
      f: [["ŷ = f(x; θ)", [["x", "the input"], ["θ", "“theta”: the model’s adjustable numbers, called parameters"], ["f(x; θ)", "the model: a function of x whose exact shape depends on θ"], ["ŷ", "“y-hat”: the model’s prediction"]], "A model with parameters"],
        ["error = ŷ − y", [["y", "the true answer for that example"], ["ŷ − y", "how far the prediction is from the truth; positive means too high"]], "Prediction error"]],
      ex: ["Model ŷ = w·x + b with parameters θ = (w, b). Start with w = 5 and b = 30.", "For x = 2 hours: ŷ = 5 × 2 + 30 = 40, but the true score is y = 60, so the error is 40 − 60 = −20: too low.", "Learning adjusts w and b to shrink such errors across all examples, ending at w = 10 and b = 40, where every error is 0."]
    },
    s5: ["ML is usually split into three kinds. **Supervised learning** learns from inputs paired with correct outputs (labels). **Unsupervised learning** finds structure in inputs with no labels, such as groups of similar customers. **Reinforcement learning** learns by trial and error from rewards. Level 1 covers each.",
      "Training an ML model needs three ingredients: data, a model family (for example straight lines, or decision trees), and a way to measure and reduce error, called the loss function and the optimiser.",
      "The point of ML is generalisation, so the data is split: the model learns from a training set and is judged on separate data it has never seen."],
    s6: ["Recommendation feeds, voice assistants, translation, credit scoring, medical image analysis and self-driving perception all rely on ML models trained on large datasets.",
      "In IOAI tasks you repeat the full ML loop: load data, choose a model, train it, measure it on held-out data, and improve it."],
    notes: ["ML: learning patterns from data instead of hand-writing rules.", "Traditional programming: rules + data → answers. ML: data + answers → rules (a model).", "A model ŷ = f(x; θ) has parameters θ that training adjusts.", "Three kinds: supervised, unsupervised, reinforcement learning."],
    traps: ["ML does not mean the computer understands; it fits patterns, including wrong ones if the data is biased.", "More data helps only if it is relevant and correctly labelled."],
    terms: [["Model", "a function with adjustable parameters that maps inputs to predictions"], ["Parameter", "a number inside the model that is learned from data"]],
    q1: [["What does machine learning learn from?", ["Data", "Only hand-written rules", "Random guesses", "The programming language"], "ML models learn patterns from examples."],
      ["In ŷ = f(x; θ), what is ŷ?", ["The model’s prediction", "The true answer", "The input", "A parameter"], "The hat means “estimated”: ŷ is the prediction."],
      ["Which kind of ML learns from examples paired with correct answers?", ["Supervised learning", "Unsupervised learning", "Reinforcement learning", "Symbolic AI"], "Supervised learning uses labelled examples."]],
    q2: [["A model predicts 72 when the true value is 80. What is the error ŷ − y?", ["−8", "8", "152", "0.9"], "72 − 80 = −8: the prediction is 8 too low."],
      ["Traditional programming turns rules and data into answers. What does ML turn into what?", ["Data and answers into rules (a model)", "Rules into data", "Answers into data", "Models into rules"], "ML infers the rule from examples of inputs and correct outputs."],
      ["Why is a trained model judged on data it has not seen?", ["Because the goal is to work on new cases, not to repeat the training examples", "Because training data is always wrong", "Because unseen data is smaller", "Because it makes the score higher"], "Performance on seen data overstates real performance; unseen data measures generalisation."]]
  },

  "what-is-dl": {
    s1: ["Deep learning (DL) is a kind of machine learning that uses neural networks with many layers. Each layer transforms its input a little, and stacked together the layers can learn very complex patterns, like recognising a face or understanding a sentence.",
      "AI, ML and DL are nested like circles: all deep learning is machine learning, and all machine learning is AI, but not the other way round."],
    s2: ["In classical ML, people often decide which measurements (features) to give the model, for example “number of exclamation marks” for spam. Deep learning learns useful features by itself from raw data such as pixels or characters.",
      "In an image network, early layers respond to simple things like edges, middle layers to textures and parts, and later layers to whole objects. Nobody writes these detectors; they emerge from training on many examples."],
    s3: ["To recognise handwritten digits, a classical approach might measure stroke angles and loop counts by hand, then train a simple classifier on them.",
      "A deep network takes the 28 × 28 = 784 pixel values directly and learns its own features. It typically does better, but it needs more data and more computing power."],
    m: {
      p: ["A neural network is a chain of simple functions, one per layer. Each layer computes a weighted sum and then applies a non-linear function."],
      f: [["h = g(W·x + b)", [["x", "the layer’s input, a list of numbers"], ["W", "the weight matrix: learned numbers saying how strongly each input affects each output"], ["b", "the bias: learned numbers added after the weighted sum"], ["g", "an activation function, such as ReLU, which bends the result so the network can model curves"], ["h", "the layer’s output, passed to the next layer"]], "One layer"],
        ["ŷ = f₃(f₂(f₁(x)))", [["f₁, f₂, f₃", "three layers applied one after another"], ["“deep”", "many such layers stacked"]], "A deep network"],
        ["ReLU(z) = max(0, z)", [["z", "a number produced by the weighted sum"], ["max(0, z)", "z if z is positive, otherwise 0"]], "ReLU activation"]],
      ex: ["One neuron with inputs x = (2, 1), weights w = (0.5, −1) and bias b = 0.2.", "Weighted sum: 0.5 × 2 + (−1) × 1 + 0.2 = 1 − 1 + 0.2 = 0.2. ReLU(0.2) = 0.2, so the neuron outputs 0.2.", "With b = −0.5 instead, the sum is −0.5 and ReLU gives 0: the neuron stays silent."]
    },
    s5: ["“Deep” refers to the number of layers. Depth lets a network build complex features out of simpler ones, which is why DL dominates perception and language tasks.",
      "Deep learning took off around 2012 thanks to three things: large labelled datasets such as ImageNet, GPUs that do millions of multiplications in parallel, and better training methods. Today’s large language models are deep networks with billions of parameters.",
      "Trade-offs: DL usually needs more data and compute, is harder to interpret, and on small tabular datasets it is often beaten by classical methods such as gradient-boosted trees. Choosing between them is a core competition skill."],
    s6: ["Face unlock, speech recognition, machine translation, chatbots and image generators are all deep learning. In IOAI, sections 2 to 4 of the syllabus (neural networks, computer vision, language and audio) are deep learning.",
      "For tabular data tasks, IOAI competitors still often start with classical ML because it is fast and strong on small datasets."],
    notes: ["DL is ML with many-layered neural networks.", "AI ⊃ ML ⊃ DL: every DL system is ML, every ML system is AI.", "DL learns its own features from raw data; classical ML often relies on hand-made features.", "One layer: h = g(W·x + b), with g a non-linear activation."],
    traps: ["Deep learning is not always best: on small tabular datasets, classical ML often wins.", "“Deep” means many layers, not deep understanding."],
    terms: [["Neural network", "a model made of layers of simple units, each computing a weighted sum followed by an activation"], ["Feature learning", "the network discovering useful input representations by itself"]],
    q1: [["How are AI, ML and DL related?", ["DL is part of ML, which is part of AI", "AI is part of DL", "ML and DL are unrelated", "DL is part of AI but not of ML"], "They are nested: AI ⊃ ML ⊃ DL."],
      ["What makes deep learning “deep”?", ["Many layers in the network", "Very large input images", "Long training sentences", "Complicated maths symbols"], "Depth is the number of layers."],
      ["What is ReLU(−3)?", ["0", "−3", "3", "1"], "ReLU keeps positive values and turns negatives into 0."]],
    q2: [["A neuron has inputs (1, 3), weights (2, −1) and bias 0.5. What does it output with ReLU?", ["0", "−0.5", "0.5", "5.5"], "2 × 1 + (−1) × 3 + 0.5 = −0.5, and ReLU(−0.5) = 0."],
      ["You have 800 rows of tabular data with 12 columns. What is a sensible first model?", ["A classical method such as gradient-boosted trees", "A billion-parameter neural network", "A language model", "No model is possible"], "Small tabular datasets are where classical ML is usually strongest and quickest."],
      ["Why do neural networks need non-linear activations between layers?", ["Without them, stacked layers collapse into one linear function", "They make training slower on purpose", "They remove the need for data", "They turn networks into decision trees"], "A composition of linear maps is linear, so depth would add nothing without non-linearity."]]
  },

  "model": {
    s1: ["A model is the thing a machine learning system builds: a mathematical function that takes an input and produces a prediction. Once trained, you give it new inputs and it gives you outputs.",
      "A weather model takes today’s measurements and predicts tomorrow’s temperature; a spam model takes an email and predicts spam or not spam."],
    s2: ["A model is a simplified description of reality that is useful for prediction. A map is a model of a city: it leaves out most details but gets you where you need to go.",
      "An ML model is the same: it does not copy the world, it captures the regularities in the data that matter for the task. A straight line through house prices ignores many factors, yet it can still predict reasonably well."],
    s3: ["After training, a house-price model might be: price = 3,000 × area + 50,000 (area in square metres, price in euros).",
      "For a 100 m² flat it predicts 3,000 × 100 + 50,000 = 350,000 euros. The numbers 3,000 and 50,000 are the model’s learned parameters; the formula shape (a straight line) is the model family."],
    m: {
      p: ["A model has two parts: a form chosen by you, and parameters learned from data."],
      f: [["ŷ = f(x; θ)", [["f", "the model’s form, for example “a straight line” or “a decision tree of depth 3”"], ["θ", "the learned parameters, for example the slope and intercept"], ["x", "the input"], ["ŷ", "the prediction"]], "Form and parameters"],
        ["ŷ = w·x + b", [["w", "the weight (slope): change in prediction per unit of x"], ["b", "the bias (intercept): the prediction when x = 0"]], "A linear model"]],
      ex: ["Linear model with w = 3,000 and b = 50,000.", "x = 80 m²: ŷ = 3,000 × 80 + 50,000 = 290,000.", "x = 120 m²: ŷ = 3,000 × 120 + 50,000 = 410,000.", "Each extra square metre adds 3,000 to the prediction: that is what w means."]
    },
    s5: ["The form of a model is called the model family or hypothesis space: all the functions it could represent. Linear models, decision trees, k-nearest neighbours and neural networks are different families.",
      "Choosing the family is a trade-off. Too simple a family cannot capture the pattern (underfitting); too flexible a family can memorise noise (overfitting). Level 1 makes this precise.",
      "A trained model is stored as its parameters. A linear model needs a handful of numbers; a large language model stores billions. “Saving a model” means saving these numbers, and “loading” it means putting them back into the same form."],
    s6: ["You will rarely write models from scratch: libraries such as scikit-learn and PyTorch provide model families, and training fills in the parameters. In IOAI you often compare several model families on the same data and keep the one that generalises best.",
      "Pretrained models, such as ResNet for images or BERT for text, are models whose parameters someone else already learned on huge datasets, ready for you to reuse."],
    notes: ["Model = form (chosen) + parameters (learned).", "A model maps an input to a prediction: ŷ = f(x; θ).", "Families: linear models, trees, k-NN, neural networks.", "Saving a model means saving its parameters."],
    traps: ["The model is not the algorithm: the algorithm is the procedure that trains (or uses) the model.", "A more complex model is not automatically better; it can overfit."],
    terms: [["Model family", "the set of functions a type of model can represent"], ["Pretrained model", "a model whose parameters were already learned, ready to reuse"]],
    q1: [["What does a trained model do?", ["Turns an input into a prediction", "Collects new data", "Writes rules in English", "Stores the training data only"], "A model is a function from inputs to predictions."],
      ["In price = 3,000 × area + 50,000, which numbers are learned parameters?", ["3,000 and 50,000", "Area and price", "Only the multiplication sign", "None of them"], "The slope and intercept are learned; area is the input and price the output."],
      ["Which is a model family?", ["Decision trees", "A CSV file", "A GPU", "Python"], "Decision trees are a kind of model; the others are data, hardware or a language."]],
    q2: [["With ŷ = 2x + 5, by how much does ŷ change when x rises from 10 to 13?", ["6", "3", "11", "2"], "The slope is 2, so 3 extra units of x add 2 × 3 = 6."],
      ["What does “saving a trained model” store?", ["Its learned parameters (and its form)", "The whole training dataset", "The test results only", "The programming language"], "The parameters are what training produced; with the form, they define the model."],
      ["A model family is so flexible it can fit every training point exactly, noise included. What is the risk?", ["Overfitting: poor predictions on new data", "Underfitting", "It cannot be trained", "It needs no parameters"], "Fitting noise means memorising quirks of the training set, which do not repeat in new data."]]
  },

  "algorithm": {
    s1: ["An algorithm is a precise, step-by-step procedure for solving a problem. A recipe is an algorithm for a meal; long division is an algorithm for dividing numbers.",
      "In machine learning, the learning algorithm is the procedure that takes data and produces a model. Gradient descent, for instance, adjusts a model’s parameters step by step to reduce its error."],
    s2: ["Keep two things apart. The model is the result: a function you can use to predict. The algorithm is the process: the steps that found that function.",
      "A sat-nav uses a route-finding algorithm to produce a route. The route is the result; the algorithm is how it was found. In ML, “linear regression” can mean the model (a straight line) or the algorithm that fits it (least squares)."],
    s3: ["An algorithm to find the largest number in a list:",
      "- Set best to the first number.",
      "- For each remaining number, if it is larger than best, set best to it.",
      "- When the list ends, return best.",
      "On [4, 9, 2, 7]: best = 4, then 9, then stays 9, then stays 9; it returns 9. Every step is exact and it always finishes: that is what makes it an algorithm."],
    m: {
      p: ["Many learning algorithms repeat one update rule until the error stops improving. Here is the core of gradient descent, studied properly in Level 2."],
      f: [["θ ← θ − η · g", [["θ", "a parameter of the model"], ["←", "“is replaced by”: the new value goes into θ"], ["η", "“eta”, the learning rate: the step size, a small positive number"], ["g", "the gradient: how much the error grows when θ increases"]], "One gradient descent step"],
        ["error(θ) = (θ − 3)², with gradient g = 2(θ − 3)", [["error(θ)", "an example error function, smallest when θ = 3"], ["g", "its slope at θ"]], "An example error"]],
      ex: ["Start at θ = 0 with η = 0.25.", "Step 1: g = 2(0 − 3) = −6, so θ = 0 − 0.25 × (−6) = 1.5.", "Step 2: g = 2(1.5 − 3) = −3, so θ = 1.5 + 0.75 = 2.25.", "Step 3: g = −1.5, so θ = 2.625. Each step halves the distance to 3: the algorithm closes in on the minimum."]
    },
    s5: ["Algorithms are judged on correctness (do they give the right result?), termination (do they finish?) and efficiency (how much time and memory do they use as the input grows?). Efficiency is described with big-O notation: an O(n) algorithm does work proportional to the input size n; an O(n²) one grows with its square.",
      "Machine learning involves two kinds of procedure: **training algorithms** (least squares, gradient descent, tree growing, k-means) that produce a model, and **inference**, which uses the trained model on new inputs. Training is usually far more expensive.",
      "Some ML algorithms are exact (the least-squares formula gives the best line directly). Others are iterative and approximate (gradient descent gets closer with each step), and some use randomness, so the same code can give slightly different models unless you fix a random seed."],
    s6: ["When an IOAI task says “train a classifier”, you pick a model family and a training algorithm, often bundled together in one library call such as `model.fit(X, y)`.",
      "Efficiency matters under a time limit: an O(n²) method such as plain k-nearest neighbours can become too slow on a large dataset."],
    notes: ["Algorithm: an exact, finite sequence of steps that solves a problem.", "Model = result; learning algorithm = the procedure that produces it.", "Gradient descent update: θ ← θ − η·g.", "Big-O describes how cost grows with input size."],
    traps: ["“Linear regression” can mean the model or the fitting algorithm; read the context.", "Randomness in training (initial values, shuffling) can change results; fix seeds to reproduce them."],
    terms: [["Big-O notation", "a way to describe how an algorithm’s cost grows with the size of its input"], ["Iterative algorithm", "an algorithm that repeats an update step, getting closer to the answer each time"]],
    q1: [["What is an algorithm?", ["A precise step-by-step procedure", "A trained prediction function", "A type of data", "A computer chip"], "Algorithms are procedures; the trained function is the model."],
      ["In ML, what does the learning algorithm produce?", ["A model", "The dataset", "The labels", "The GPU"], "Training algorithms turn data into a model."],
      ["In θ ← θ − η·g, what is η?", ["The learning rate (step size)", "The gradient", "The error", "The prediction"], "η sets how big each step is."]],
    q2: [["With θ = 4, η = 0.1 and gradient g = 6, what is θ after one step?", ["3.4", "4.6", "3.9", "−2"], "4 − 0.1 × 6 = 3.4."],
      ["An O(n²) algorithm takes 1 second on 1,000 items. Roughly how long on 3,000 items?", ["9 seconds", "3 seconds", "6 seconds", "1 second"], "Tripling n multiplies an O(n²) cost by 3² = 9."],
      ["Two training runs of the same code give slightly different models. What is the most likely reason?", ["Randomness in training, such as random initial values or shuffling", "The algorithm is not an algorithm", "The data changed by itself", "The computer is broken"], "Many training algorithms use randomness; fixing the seed makes runs repeatable."]]
  }
});

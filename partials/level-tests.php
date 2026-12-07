<?php
/*
 * Content of the three free level tests on /ielts-level-test (Elementary, Intermediate, Advanced).
 * assets/js/level-test.js renders them in the browser. Students never see a score or the answers:
 * the marked report goes to Casper by email and a trainer follows up on WhatsApp.
 *
 * Question types
 *   mc    multiple choice: 'o' options, 'a' index of the correct option
 *   text  typed answer:    'a' the answer shown in the report, 'accept' every spelling that counts as right
 *                          (compared in lower case with spaces and punctuation removed)
 * Each test has three parts, in this order
 *   Part 1  'grammar' + 'reading' sections share one title and count as one 20-question part.
 *           Reading questions show the 'passage' (title + paragraphs) beside them.
 *   Part 2  'listening': 'audio' + questions, all on one page. The recording plays once, with no
 *           pause, seek or replay. The transcript is in the trainer's question-set doc.
 *   Part 3  'writing': a 50 to 75-word 'paragraph' to summarise in one or two sentences
 *           ('min' / 'max' words are a guide only). Marked by a trainer.
 * 'bands': [minimum % of the marked questions, band, CEFR, position on the 3–9 band scale, advice]
 *          Used only in the report Casper receives.
 */

$level_tests = [
  'elementary' => [
    'name' => 'Elementary',
    'cefr' => 'A1–A2',
    'bandRange' => 'Band 3.0 to 4.5',
    'blurb' => 'Everyday English: simple grammar, a short notice, a phone call and a short summary.',
    'minutes' => 15,
    'bands' => [
      [0, '3.5 or below', 'A1', 3.3, 'You are starting out. Daily practice with basic grammar and common words will move you up quickly.'],
      [45, '4.0 to 4.5', 'A2', 4.25, 'You can manage simple everyday English. Building grammar accuracy and vocabulary will take you towards Band 5.'],
      [75, '5.0 or above', 'A2+', 5.1, 'Strong for this level. Try the Intermediate test next to see where you really are.'],
    ],
    'sections' => [
      ['type' => 'grammar', 'title' => 'Grammar, vocabulary and reading', 'questions' => [
        ['t' => 'mc', 'q' => 'My sister ___ a teacher.', 'o' => ['am', 'is', 'are', 'be'], 'a' => 1],
        ['t' => 'mc', 'q' => 'They ___ football every Sunday.', 'o' => ['plays', 'play', 'playing', 'is play'], 'a' => 1],
        ['t' => 'mc', 'q' => 'I was born ___ 2005.', 'o' => ['on', 'at', 'in', 'by'], 'a' => 2],
        ['t' => 'mc', 'q' => 'She ___ to the market yesterday.', 'o' => ['go', 'goes', 'went', 'gone'], 'a' => 2],
        ['t' => 'mc', 'q' => 'Which word is the opposite of “hot”?', 'o' => ['warm', 'cold', 'wet', 'dry'], 'a' => 1],
        ['t' => 'mc', 'q' => '___ you like tea?', 'o' => ['Do', 'Does', 'Are', 'Is'], 'a' => 0],
        ['t' => 'mc', 'q' => 'He can ___ English very well.', 'o' => ['speaks', 'speak', 'speaking', 'to speak'], 'a' => 1],
        ['t' => 'mc', 'q' => 'The class starts ___ 9 o’clock.', 'o' => ['in', 'on', 'at', 'to'], 'a' => 2],
        ['t' => 'mc', 'q' => 'I have ___ apple in my bag.', 'o' => ['a', 'an', 'the', 'some'], 'a' => 1],
        ['t' => 'mc', 'q' => 'We are ___ dinner now.', 'o' => ['eat', 'eats', 'eating', 'ate'], 'a' => 2],
        ['t' => 'mc', 'q' => 'This bag is ___ than that one.', 'o' => ['big', 'bigger', 'biggest', 'more big'], 'a' => 1],
        ['t' => 'mc', 'q' => 'Which spelling is correct?', 'o' => ['beautiful', 'beatiful', 'beautifull', 'beutiful'], 'a' => 0],
        ['t' => 'mc', 'q' => 'My brother ___ like coffee.', 'o' => ['don’t', 'doesn’t', 'isn’t', 'not'], 'a' => 1],
        ['t' => 'mc', 'q' => 'I usually go to work ___ bus.', 'o' => ['on', 'by', 'in', 'with'], 'a' => 1],
        ['t' => 'mc', 'q' => 'This is ___ house. We bought it last year.', 'o' => ['our', 'we', 'us', 'ours'], 'a' => 0],
      ]],
      ['type' => 'reading', 'title' => 'Grammar, vocabulary and reading', 'passage' => ['title' => 'Sunrise Swimming Pool', 'paras' => ['Open every day from 7 a.m. to 9 p.m. Children under 12 must swim with an adult. Swimming lessons for beginners are on Tuesday and Thursday evenings at 6 p.m.', 'A single ticket costs £4 for adults and £2 for children. The café is on the first floor and is open from 10 a.m. to 6 p.m. Please do not bring food into the pool area.']], 'questions' => [
        ['t' => 'mc', 'q' => 'What time does the pool close?', 'o' => ['6 p.m.', '7 p.m.', '9 p.m.'], 'a' => 2],
        ['t' => 'mc', 'q' => 'Who must swim with an adult?', 'o' => ['Children under 12', 'Beginners', 'All children'], 'a' => 0],
        ['t' => 'mc', 'q' => 'When are the lessons for beginners?', 'o' => ['Tuesday and Thursday mornings', 'Tuesday and Thursday evenings', 'Every evening'], 'a' => 1],
        ['t' => 'mc', 'q' => 'How much is a ticket for a child?', 'o' => ['£2', '£4', '£6'], 'a' => 0],
        ['t' => 'mc', 'q' => 'You can eat your own food in the pool area.', 'o' => ['True', 'False'], 'a' => 1],
      ]],
      ['type' => 'listening', 'title' => 'Listening', 'audio' => '/assets/audio/level-test-elementary.mp3', 'intro' => 'A man phones a library to get a library card. Play the recording and answer as you listen. Write ONE WORD AND/OR A NUMBER for each answer.', 'questions' => [
        ['t' => 'text', 'q' => 'Surname: David ___', 'a' => 'Mathew', 'accept' => ['mathew']],
        ['t' => 'text', 'q' => 'Phone number: ___', 'a' => '07952 448160', 'accept' => ['07952448160']],
        ['t' => 'text', 'q' => 'Address: ___ River Road', 'a' => '42', 'accept' => ['42', 'fortytwo']],
        ['t' => 'text', 'q' => 'Type of card: a ___ card', 'a' => 'student', 'accept' => ['student']],
        ['t' => 'text', 'q' => 'Cost per year: £___', 'a' => '5', 'accept' => ['5', 'five', '500', '5pounds', 'fivepounds']],
        ['t' => 'text', 'q' => 'Bring a photo and a ___ ID card', 'a' => 'college', 'accept' => ['college']],
      ]],
      ['type' => 'writing', 'title' => 'Writing', 'paragraph' => 'Meera lives in a small town near Kochi. Every morning, she walks to the bus stop with her younger brother. The bus is often late, so they sometimes miss the first class at school. Last month, their father bought them two bicycles. Now they ride to school together, arrive on time and feel much happier.', 'prompt' => 'Summarise this paragraph in one or two sentences, using your own words.', 'min' => 10, 'max' => 50],
    ],
  ],
  'intermediate' => [
    'name' => 'Intermediate',
    'cefr' => 'B1–B2',
    'bandRange' => 'Band 5.0 to 6.5',
    'blurb' => 'The level most IELTS candidates are at: conditionals, True / False / Not Given, a student discussion.',
    'minutes' => 20,
    'bands' => [
      [0, '4.5 or below', 'A2', 4.5, 'Start with the Elementary test, or build your grammar foundations before moving to IELTS practice.'],
      [40, '5.0 to 5.5', 'B1', 5.25, 'You handle everyday English. Grammar accuracy, Task 2 structure and listening for detail will lift you into the 6s.'],
      [65, '6.0 to 6.5', 'B2', 6.25, 'A solid level. The usual gap to Band 7 is accuracy under time pressure, a wider vocabulary and well-organised essays.'],
      [85, '7.0 or above', 'C1', 7, 'Very strong for this level. Take the Advanced test to see if you are ready for Band 7.5 and above.'],
    ],
    'sections' => [
      ['type' => 'grammar', 'title' => 'Grammar, vocabulary and reading', 'questions' => [
        ['t' => 'mc', 'q' => 'I ___ here for three years now.', 'o' => ['am working', 'have been working', 'work', 'worked'], 'a' => 1],
        ['t' => 'mc', 'q' => 'If I ___ more time, I would learn French.', 'o' => ['have', 'had', 'will have', 'would have'], 'a' => 1],
        ['t' => 'mc', 'q' => 'She asked me where ___.', 'o' => ['I lived', 'did I live', 'do I live', 'I am live'], 'a' => 0],
        ['t' => 'mc', 'q' => 'The bridge ___ in 1998.', 'o' => ['built', 'was built', 'has built', 'was building'], 'a' => 1],
        ['t' => 'mc', 'q' => 'He’s used to ___ early, so 5 a.m. is easy for him.', 'o' => ['get up', 'getting up', 'got up', 'gets up'], 'a' => 1],
        ['t' => 'mc', 'q' => 'You ___ wear a uniform; it’s optional.', 'o' => ['mustn’t', 'don’t have to', 'can’t', 'shouldn’t'], 'a' => 1],
        ['t' => 'mc', 'q' => 'Which word is closest in meaning to “reluctant”?', 'o' => ['eager', 'unwilling', 'angry', 'careful'], 'a' => 1],
        ['t' => 'mc', 'q' => 'The match was ___ because of the rain.', 'o' => ['called off', 'called up', 'called in', 'called back'], 'a' => 0],
        ['t' => 'mc', 'q' => 'She is the woman ___ car was stolen.', 'o' => ['who', 'which', 'whose', 'whom'], 'a' => 2],
        ['t' => 'mc', 'q' => 'Unless you hurry, you ___ the train.', 'o' => ['miss', 'will miss', 'would miss', 'missed'], 'a' => 1],
        ['t' => 'mc', 'q' => '___ being tired, he finished the report.', 'o' => ['Although', 'In spite of', 'Even', 'However'], 'a' => 1],
        ['t' => 'mc', 'q' => 'The results were ___; nobody expected them.', 'o' => ['predictable', 'surprising', 'obvious', 'typical'], 'a' => 1],
        ['t' => 'mc', 'q' => 'I wish I ___ to the party last night.', 'o' => ['went', 'had gone', 'would go', 'have gone'], 'a' => 1],
        ['t' => 'mc', 'q' => 'By next June, she ___ her degree.', 'o' => ['will finish', 'will have finished', 'finishes', 'has finished'], 'a' => 1],
        ['t' => 'mc', 'q' => '“On the other hand” is used to show ___.', 'o' => ['a result', 'an example', 'a contrast', 'a time'], 'a' => 2],
      ]],
      ['type' => 'reading', 'title' => 'Grammar, vocabulary and reading', 'passage' => ['title' => 'Working from home: a mixed picture', 'paras' => ['Before 2020, only a small minority of office workers in Britain worked from home regularly. Today, a much larger share do so for at least part of the week. Supporters of remote working argue that it saves both time and money: some commuters in London spend more than an hour a day travelling, and season tickets can cost several thousand pounds a year.', 'However, the picture is not entirely positive. Several surveys have found that younger employees in particular feel isolated when working from home, and some say they learn less because they cannot watch experienced colleagues at work. Managers, meanwhile, are divided. Some report that productivity has risen, while others worry that teamwork and creativity suffer when staff rarely meet in person.', 'As a result, many companies have adopted a “hybrid” model, in which employees spend two or three days a week in the office. Whether this compromise will last remains to be seen.']], 'questions' => [
        ['t' => 'mc', 'q' => 'Before 2020, most office workers in Britain worked from home regularly.', 'o' => ['True', 'False', 'Not Given'], 'a' => 1],
        ['t' => 'mc', 'q' => 'Some London commuters travel for more than an hour a day.', 'o' => ['True', 'False', 'Not Given'], 'a' => 0],
        ['t' => 'mc', 'q' => 'Younger employees earn less when they work from home.', 'o' => ['True', 'False', 'Not Given'], 'a' => 2],
        ['t' => 'mc', 'q' => 'All managers agree that productivity has improved.', 'o' => ['True', 'False', 'Not Given'], 'a' => 1],
        ['t' => 'mc', 'q' => 'In a hybrid model, employees:', 'o' => ['work only from home', 'spend part of the week in the office', 'choose their own hours'], 'a' => 1],
      ]],
      ['type' => 'listening', 'title' => 'Listening', 'audio' => '/assets/audio/level-test-intermediate.mp3', 'intro' => 'Two students, Anna and Mark, plan a presentation about cycling to university. Play the recording and answer as you listen.', 'questions' => [
        ['t' => 'mc', 'q' => 'How many people answered the survey?', 'o' => ['80', '120', '150'], 'a' => 1],
        ['t' => 'mc', 'q' => 'What was the main reason students gave for not cycling?', 'o' => ['The weather', 'The cost of a bike', 'Safety'], 'a' => 2],
        ['t' => 'mc', 'q' => 'Where are there no cycle lanes at the moment?', 'o' => ['In the city centre', 'On the road from the student village to the campus', 'Around the campus'], 'a' => 1],
        ['t' => 'mc', 'q' => 'Why did the bike-sharing scheme close?', 'o' => ['Too few people used it', 'Too many bikes were damaged', 'It cost too much'], 'a' => 1],
        ['t' => 'text', 'q' => 'The presentation lasts ___ minutes, not counting questions. (Write A NUMBER.)', 'a' => '15', 'accept' => ['15', 'fifteen']],
        ['t' => 'mc', 'q' => 'Who will prepare the slides?', 'o' => ['Anna', 'Mark', 'Both of them'], 'a' => 1],
      ]],
      ['type' => 'writing', 'title' => 'Writing', 'paragraph' => 'Many cities are building new parks, even where land is expensive. Supporters say parks give people a place to exercise and meet their neighbours, which improves both physical and mental health. Parks also help to cool the air during hot summers. However, critics argue that the land could be used for much-needed housing, and that parks are costly to maintain. City councils must balance these needs carefully.', 'prompt' => 'Summarise this paragraph in one or two sentences, using your own words.', 'min' => 10, 'max' => 50],
    ],
  ],
  'advanced' => [
    'name' => 'Advanced',
    'cefr' => 'C1–C2',
    'bandRange' => 'Band 7.0 and above',
    'blurb' => 'For Band 7+ targets: inversion, a demanding passage and an academic lecture.',
    'minutes' => 25,
    'bands' => [
      [0, '6.0 or below', 'B2', 5.8, 'This test is hard. Try the Intermediate test to get a clearer picture of your level.'],
      [40, '6.5', 'B2+', 6.5, 'You are close to Band 7. Precise vocabulary, complex grammar used accurately and well-argued essays are what close the gap.'],
      [65, '7.0 to 7.5', 'C1', 7.25, 'Strong, accurate English. Your final band will depend on Writing and Speaking, so get them checked against the official criteria.'],
      [85, '8.0 or above', 'C2', 8.2, 'Excellent. Expert feedback on Writing and Speaking is what turns this into an 8 on the day.'],
    ],
    'sections' => [
      ['type' => 'grammar', 'title' => 'Grammar, vocabulary and reading', 'questions' => [
        ['t' => 'mc', 'q' => 'Not until the results were published ___ the scale of the problem.', 'o' => ['we realised', 'did we realise', 'we did realise', 'realised we'], 'a' => 1],
        ['t' => 'mc', 'q' => 'Had the government acted sooner, the crisis ___.', 'o' => ['would be avoided', 'would have been avoided', 'had been avoided', 'will be avoided'], 'a' => 1],
        ['t' => 'mc', 'q' => 'Which word is closest in meaning to “ubiquitous”?', 'o' => ['rare', 'found everywhere', 'very old', 'unclear'], 'a' => 1],
        ['t' => 'mc', 'q' => 'She ___ have left already; her coat is still here.', 'o' => ['can’t', 'mustn’t', 'needn’t', 'shouldn’t'], 'a' => 0],
        ['t' => 'mc', 'q' => 'It is essential that every applicant ___ the form by Friday.', 'o' => ['submits', 'submit', 'submitted', 'will submit'], 'a' => 1],
        ['t' => 'mc', 'q' => 'The new policy could ___ a serious threat to small businesses.', 'o' => ['pose', 'do', 'give', 'take'], 'a' => 0],
        ['t' => 'mc', 'q' => '___ the evidence, the jury reached a unanimous verdict.', 'o' => ['Having considered', 'Considered', 'To consider', 'Being considered'], 'a' => 0],
        ['t' => 'mc', 'q' => 'The scheme was abandoned, ___ was a pity given the money spent.', 'o' => ['that', 'which', 'what', 'who'], 'a' => 1],
        ['t' => 'mc', 'q' => 'Which word is closest in meaning to “exacerbate”?', 'o' => ['relieve', 'worsen', 'explain', 'delay'], 'a' => 1],
        ['t' => 'mc', 'q' => 'Scarcely ___ the room when the lights went out.', 'o' => ['had she entered', 'she had entered', 'did she entered', 'she entered'], 'a' => 0],
        ['t' => 'mc', 'q' => 'The minister refused to ___ the allegations, saying only that an inquiry was under way.', 'o' => ['comment on', 'comment about', 'comment to', 'comment at'], 'a' => 0],
        ['t' => 'mc', 'q' => 'Which word means “to make something seem less important than it is”?', 'o' => ['overstate', 'downplay', 'undermine', 'outweigh'], 'a' => 1],
        ['t' => 'mc', 'q' => 'I’d rather you ___ this to anyone.', 'o' => ['don’t mention', 'didn’t mention', 'not mention', 'won’t mention'], 'a' => 1],
        ['t' => 'mc', 'q' => 'There has been a marked ___ in air quality since the ban.', 'o' => ['improve', 'improvement', 'improving', 'improved'], 'a' => 1],
      ]],
      ['type' => 'reading', 'title' => 'Grammar, vocabulary and reading', 'passage' => ['title' => 'The myth of multitasking', 'paras' => ['Many people pride themselves on their ability to multitask, answering emails while listening to a meeting or moving between several projects at once. Yet a growing body of research suggests that what we call multitasking is, for the most part, rapid task-switching, and that each switch carries a cost. When attention moves from one task to another, the brain must disengage from the first set of rules and load the second. The delay may last only a fraction of a second, but across a working day these “switch costs” accumulate.', 'Paradoxically, those who multitask most heavily tend to be worse at it. Studies comparing frequent and infrequent media multitaskers have found that the former are more easily distracted by irrelevant information, perhaps because constant switching trains the mind to treat every new input as potentially important.', 'This is not to say that all simultaneous activity is harmful. Tasks that are highly automatic, such as walking, can usually be combined with conversation without difficulty. The problem arises when two tasks compete for the same mental resources, as reading and listening to speech both do. Recognising this distinction may be more useful than simply telling people to stop multitasking altogether.']], 'questions' => [
        ['t' => 'mc', 'q' => 'According to the passage, most multitasking is actually:', 'o' => ['doing two things at exactly the same time', 'switching quickly between tasks', 'ignoring less important tasks'], 'a' => 1],
        ['t' => 'mc', 'q' => 'Switch costs are too small to affect a person’s working day.', 'o' => ['True', 'False', 'Not Given'], 'a' => 1],
        ['t' => 'mc', 'q' => 'Heavy multitaskers are more easily distracted than light multitaskers.', 'o' => ['True', 'False', 'Not Given'], 'a' => 0],
        ['t' => 'mc', 'q' => 'Frequent multitaskers usually earn higher salaries.', 'o' => ['True', 'False', 'Not Given'], 'a' => 2],
        ['t' => 'text', 'q' => 'Walking and talking can be combined because walking is highly ___. (ONE WORD from the passage)', 'a' => 'automatic', 'accept' => ['automatic']],
        ['t' => 'text', 'q' => 'Problems arise when two tasks compete for the same mental ___. (ONE WORD from the passage)', 'a' => 'resources', 'accept' => ['resources']],
      ]],
      ['type' => 'listening', 'title' => 'Listening', 'audio' => '/assets/audio/level-test-advanced.mp3', 'intro' => 'Part of a university lecture about urban heat islands. Play the recording and answer as you listen. For the notes, write ONE WORD OR A NUMBER.', 'questions' => [
        ['t' => 'text', 'q' => 'In large cities, the difference can reach ___ °C.', 'a' => '7', 'accept' => ['7', 'seven', '7c', '7degrees']],
        ['t' => 'text', 'q' => 'The effect is usually strongest at ___.', 'a' => 'night', 'accept' => ['night', 'nighttime', 'nights']],
        ['t' => 'text', 'q' => 'Concrete and ___ absorb heat during the day.', 'a' => 'asphalt', 'accept' => ['asphalt']],
        ['t' => 'text', 'q' => 'Trees cool the air by releasing water ___.', 'a' => 'vapour', 'accept' => ['vapour', 'vapor']],
        ['t' => 'text', 'q' => 'Heat speeds up the formation of ground-level ___.', 'a' => 'ozone', 'accept' => ['ozone']],
        ['t' => 'text', 'q' => 'Green roofs absorb ___ and provide habitats for insects.', 'a' => 'rainwater', 'accept' => ['rainwater']],
        ['t' => 'mc', 'q' => 'What is the main drawback of planting street trees?', 'o' => ['They are expensive', 'They take a long time to grow', 'They need a lot of water'], 'a' => 1],
      ]],
      ['type' => 'writing', 'title' => 'Writing', 'paragraph' => 'Remote learning was once seen as a poor substitute for the classroom, but recent experience has complicated that view. Self-motivated students often thrive online, valuing the freedom to study at their own pace. Yet learners who depend on structure and personal encouragement frequently fall behind, and the loss of informal contact can leave them isolated. The real challenge for educators is not choosing one model, but matching each learner to the approach that suits them.', 'prompt' => 'Summarise this paragraph in one or two sentences, using your own words.', 'min' => 10, 'max' => 50],
    ],
  ],
];

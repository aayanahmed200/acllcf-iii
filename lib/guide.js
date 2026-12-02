export const INTRO = [
  'The Aitchison College Language, Literary and Cultural Festival (ACLLCF) is Aitchison College\u2019s flagship literary event, bringing together students from across Pakistan to celebrate language, literature, history and culture.',
  'Having completed two successful editions, the festival returns for its third year with a focus on intellectual exchange, creative expression and cultural appreciation. Last year the festival welcomed over 850 delegates, who competed across a wide range of categories.',
  'The third edition runs across five wings \u2014 English, German, French, Faith & Expression, and Heritage & Horizons \u2014 with thirty categories in which participants can showcase their abilities, explore diverse traditions and engage with cultures from around the world.',
  'Scheduled for 15\u201316 January 2027, the third edition of ACLLCF is set to be the festival\u2019s largest yet.'
];

export const WINGS = [
  {
    slug: 'english',
    name: 'English Wing',
    blurb: 'Poetry, prose, debate and the word games that sit between them.',
    categories: [
      {
        no: '01',
        title: 'Prospero\u2019s Poetry',
        compulsory: false,
        team: 'Two rounds \u00b7 200 marks',
        body: [
          'Prospero\u2019s Poetry is a two-round poetry competition where delegates are judged on their feel for literature. In round one, delegates draw a famous English poet at random and are asked to go over that poet\u2019s work. They analyse the poems and highlight the poetic devices at use, then write a poem of their own on a topic the poet has already written on, using those same devices.',
          'Round two is an escape room. Delegates enter a room and hunt for poetic clues scattered across it, then form and write a poem from what they find. Points are given for both the number of clues found and the poem written. Each round carries 100 marks, for a total of 200.'
        ]
      },
      {
        no: '02',
        title: 'Fantasia',
        compulsory: true,
        team: 'One round \u00b7 3 hours \u00b7 100 marks',
        body: [
          'Fantasia is a one-round creative writing competition lasting three hours. On the day, delegates draw two chits from a basket. The chits carry the names of famous main characters from stories across the English-speaking world, including television shows and dramas.',
          'Delegates must write a 500-word short story on a theme or plot assigned on the day. The final submission is graded out of 100 marks.'
        ]
      },
      {
        no: '03',
        title: 'Icarus\u2019 Interpretive Contest',
        compulsory: false,
        team: 'Two rounds',
        body: [
          'This category blends sharp literary insight with quick-thinking communication, all through the lens of science fiction.',
          'Round one is a fast-paced multiple-choice quiz covering themes, plotlines and iconic characters from a set list of science-fiction classics: thirty minutes on the clock and twenty to thirty questions.',
          'Round two is a lightspeed guessing game. Inspired by the chaos of Family Feud, one teammate gives rapid-fire clues while the others guess the science-fiction work or character.'
        ]
      },
      {
        no: '04',
        title: 'Alexandria\u2019s Myths',
        compulsory: false,
        team: 'Two delegates per team \u00b7 two rounds',
        body: [
          'Alexandria\u2019s Myths is a two-round literary debate exploring justice, morality, inequality, power and rebellion through literature. Participants analyse fictional characters, defend controversial decisions and apply literary ideas to contemporary social dilemmas.',
          'Round one, the People\u2019s Court, is a literary trial: one team acts as accusers and the other as defenders of a character accused of a controversial decision. Opening arguments, rebuttals and a surprise Evidence Drop all count.',
          'Round two, the Alexandria Reversal, presents a contemporary moral or social dilemma. Teams defend a position, connect it to relevant literary works, then switch sides and argue the opposite view. The round closes with a verdict on the meaning of justice.',
          'Both rounds include on-the-spot preparation, and the winning team is decided on its round-two score.'
        ]
      },
      {
        no: '05',
        title: 'Cover Chronicles',
        compulsory: false,
        team: 'Buzzer rounds',
        body: [
          'A fast-paced literary visual challenge that tests whether participants can recognise iconic books from cover art alone, stripped of titles, author names and identifying text.',
          'Each round shows a cover on screen with a set of multiple-choice options. The first team to buzz earns the chance to name the title; a wrong answer lets the remaining teams buzz in. Covers mix contemporary works with literary classics, and answers are marked on a bubble sheet. The team with the most correct identifications wins.'
        ]
      },
      {
        no: '06',
        title: 'Scrabble Showdown',
        compulsory: false,
        team: 'Word game',
        body: [
          'A word-based challenge that pushes participants to think creatively within boundaries. In this twist on classic Scrabble, every word placed on the board must align with a surprise theme revealed at the start of the round \u2014 mythology and dystopia, nature and beyond.'
        ]
      }
    ]
  },
  {
    slug: 'german',
    name: 'German Wing',
    blurb: 'Language, invention and performance, with the quiz and talent show compulsory.',
    categories: [
      {
        no: '07',
        title: 'Cultural Expo',
        compulsory: true,
        team: 'No delegate cap',
        body: [
          'Each team chooses a famous invention from the German-speaking world, on a first-come, first-served basis. This is a compulsory category for all teams.',
          'Teams present a stall showcasing their chosen invention, with charts, posters or 3D models that explain the method behind it and its effect on everyday life. Delegates are provided with tables and hard boards for their stands. There is no limit on the number of delegates taking part.'
        ]
      },
      {
        no: '08',
        title: 'Scrabble Tournament',
        compulsory: false,
        team: 'One delegate per team',
        body: [
          'Each team sends one delegate. An initial vocabulary test acts as the qualifying round, from which eight delegates are chosen. Those eight play in two groups of four for a set period, and the top four go through to the final.',
          'All words must be in German. Any ambiguity is settled on site by the management using an online dictionary.'
        ]
      },
      {
        no: '09',
        title: 'German Quiz',
        compulsory: true,
        team: 'One phone with internet per team',
        body: [
          'Fifty questions in total: forty-five multiple-choice questions carrying three marks each, with no negative marking, and five photographs of famous German personalities to identify.',
          'Topics include the geography and history of Germany and the general interests of Germans. Each team needs one mobile phone with a working internet connection.'
        ]
      },
      {
        no: '10',
        title: 'Talent Show',
        compulsory: true,
        team: 'Whole team may perform \u00b7 6 minutes',
        body: [
          'Delegates prepare a performance that showcases a talent connected to the German language or culture. Dancing is strictly prohibited. Stage props and costumes are welcome.',
          'There is no delegate cap and the entire team may take part. Performances run up to six minutes, and teams must have their act approved by the category heads at least three days before the event.'
        ]
      },
      {
        no: '11',
        title: 'German Improvisierung',
        compulsory: false,
        team: 'Minimum 3 delegates \u00b7 A2/B1',
        body: [
          'A category built around German proficiency, creativity, spontaneity and teamwork. Teams are given an unfamiliar scenario in German and must develop and perform an original scene together.',
          'Through spontaneous dialogue, imaginative storytelling and collaborative problem-solving, participants show they can use the language in practical, real-life situations. A minimum of three delegates is required, and A2/B1 German is encouraged.'
        ]
      }
    ]
  },
  {
    slug: 'french',
    name: 'French Wing',
    blurb: 'Quiz, expo, charades, spelling and recitation \u2014 en fran\u00e7ais.',
    categories: [
      {
        no: '12',
        title: 'Francophone Quiz',
        compulsory: true,
        team: 'Minimum 3 delegates per team',
        body: [
          'A test of French culture, history and literature. Round one is an elimination round in which teams gain or lose points on their answers. The teams with the most points go through to round two, a buzzer round decided on a point-based bidding format.',
          'Phones and devices with internet connections are not allowed and must be handed to the category heads before the round. No books, dictionaries or written material may be used.',
          'The quiz follows six themes: the French language; the geography of France; French history and cuisine; the Fifth French Republic; popular French figures; and French businesses, historical monuments and scientific inventions.'
        ]
      },
      {
        no: '13',
        title: 'Cultural Expo',
        compulsory: true,
        team: 'No delegate cap',
        body: [
          'Each team chooses a famous invention from the French-speaking world on a first-come, first-served basis. This is a compulsory category for all teams.',
          'Teams present a stall showcasing their invention, with charts, posters or 3D models covering the method behind it and its effect on everyday life. Tables and hard boards are provided, and there is no limit on the number of delegates taking part.'
        ]
      },
      {
        no: '14',
        title: 'Charades en Fran\u00e7ais',
        compulsory: false,
        team: 'Fast-paced game',
        body: [
          'A fast game of French charades. Each round, one player from every team draws two words at random \u2014 one subject and one verb, both written in French. The rest of the team acts out the phrase without speaking, and the player who drew the words has to guess the correct French phrase.',
          'The team that guesses the most phrases within three minutes wins the round.'
        ]
      },
      {
        no: '15',
        title: 'Spelling Bee (Jenga)',
        compulsory: false,
        team: '1\u20132 delegates per team',
        body: [
          'Delegates spell a broad selection of French words of varying difficulty. Word lists are issued two weeks before the event, and delegates must learn them and spell correctly during the competition. Teams may enter one or two delegates.',
          'If a word is spelled incorrectly, the delegate takes a turn at Jenga; if the tower falls, that delegate is eliminated. Play continues until one delegate remains.'
        ]
      },
      {
        no: '16',
        title: 'Poetry Recitation',
        compulsory: false,
        team: 'One delegate per team',
        body: [
          'Delegates show how French poetry gives feeling and ideas intensity through style and rhythm. Each participant recites a poem in French, judged on their command of recitation. One delegate per team.'
        ]
      }
    ]
  },
  {
    slug: 'faith-expression',
    name: 'Faith & Expression Wing',
    blurb: 'Calligraphy, recitation and the Urdu stage.',
    categories: [
      {
        no: '17',
        title: 'Arabic Calligraphy',
        compulsory: false,
        team: 'Two participants per school',
        body: [
          'The competition is conducted in Arabic calligraphy, with the prescribed text provided at the venue. Each school may nominate two participants.',
          'Participants complete the work within the allotted time using the writing materials and calligraphy tools provided. Electronic or digital tools are not permitted, and tracing, pre-written templates, printed guides or any other assistance are strictly prohibited.',
          'The work must be completed independently and be the participant\u2019s original calligraphic work, presented with clean layout and proper presentation. The judging panel\u2019s decision is final.'
        ]
      },
      {
        no: '18',
        title: 'Na\u2019at & Qira\u2019at: Qira\u2019at',
        compulsory: false,
        team: 'Two participants \u00b7 3 minutes',
        body: [
          'A school may nominate different students for the Na\u2019at and Qira\u2019at rounds, and the awards for each are separate. There is no elimination round.',
          'Qira\u2019at is the recitation of verses from the Holy Qur\u2019an. Round one asks each participant to select and recite any verse, part of a verse or passage from memory. Each school may nominate two participants, and the maximum time is three minutes.',
          'Paper reading and electronic devices for reading are not permitted, and translation carries no marks. A single tap signals ten seconds remaining; a double tap signals that time is up. Participants need not stop immediately, though marks may be deducted for overrunning.'
        ]
      },
      {
        no: '19',
        title: 'Na\u2019at & Qira\u2019at: Na\u2019at',
        compulsory: false,
        team: 'Two participants \u00b7 3 minutes',
        body: [
          'Na\u2019at Shareef is poetry in praise of the Holy Prophet Muhammad (PBUH). Round two asks each participant to recite a selected Na\u2019at on the life, personality, character or virtues of the Holy Prophet (PBUH). Each school may nominate two participants.',
          'The piece must be a Na\u2019at and must be primarily in Urdu, though a complete couplet or a limited number of words in Arabic, Persian or a local language may be included. Song-oriented Na\u2019ats, Hamd, Marsia, Manqabat and Qawwali are not eligible, and marks may be deducted for an inappropriate selection.',
          'Music or musical accompaniment is strictly prohibited. Reading from paper is permitted. Each participant has a maximum of three minutes, and marks may be deducted for overrunning. The judging panel\u2019s decision is final.'
        ]
      },
      {
        no: '20',
        title: 'Nautankistan',
        compulsory: false,
        team: '5\u201310 students \u00b7 5\u201310 minutes',
        body: [
          'A team-based Urdu theatrical competition involving original scriptwriting and stage performance. Each team of five to ten students presents a skit lasting five to ten minutes.',
          'Prompts are distributed ten days before the festival so teams can develop scripts and performances. Final scripts and continuous video recordings must reach the category heads five days before the festival for content review.',
          'Judging covers scriptwriting, plot and themes, character portrayal, dialogue delivery (talaffuz), stage movement, synchronisation, costumes, make-up, visual presentation and overall dramatic impact.'
        ]
      },
      {
        no: '21',
        title: 'Dastangoi',
        compulsory: false,
        team: '1\u20132 students \u00b7 5\u20137 minutes',
        body: [
          'A traditional Urdu storytelling competition in which participants deliver a dramatic narration of a classic or original Urdu narrative (dastan). Performances may be individual or in pairs, with one or two students per team and a time limit of five to seven minutes.',
          'Prompts and literary themes are distributed ten days before the event, and final scripts and continuous rehearsal recordings must be submitted five days prior for content review.',
          'Performers remain seated in a traditional musnad setup, relying on vocal modulation, rhythm (ahang), facial expression and traditional gestures. Judging covers pronunciation (talaffuz), narration and pacing, character differentiation, expressive delivery, mastery of classical prose and emotional impact.'
        ]
      }
    ]
  },
  {
    slug: 'heritage-horizons',
    name: 'Heritage & Horizons Wing',
    blurb: 'History, geography and the debates that connect them.',
    categories: [
      {
        no: '22',
        title: 'Scholarly Symposium',
        compulsory: false,
        team: 'Delegate cap: 3',
        body: [
          'Delegates analyse a complex historical case study provided one week before the event, including detailed information and primary and secondary sources. They identify inaccuracies and loopholes in the material and present their findings as a research paper or a visual presentation.',
          'Preparation means researching the case study thoroughly and understanding the context of the event or figure. Both presentation formats must meet academic standards, with clear research and a clear account of the gaps found. Evaluation rests on depth of content, quality of research and effectiveness at uncovering inaccuracies. The delegate cap is three.'
        ]
      },
      {
        no: '23',
        title: 'Herodotus\u2019 Parliament',
        compulsory: false,
        team: '2 sessions of 3 hours \u00b7 cap 2',
        body: [
          'Participants take on the roles of famous historical figures and debate pivotal historical events, simulated on Model UN procedure across two sessions of three hours each.',
          'Topics include the creation of Pakistan, the French Revolution, World War II, the Biafra War and the OIC Summit. Participants research their assigned figures and understand the various perspectives on each topic. Judging covers debate, diplomacy and documentation. The delegate cap is two.'
        ]
      },
      {
        no: '24',
        title: 'Cultural Reenactment',
        compulsory: false,
        team: 'Delegate cap: 3',
        body: [
          'Delegates recreate famous historical scenes, plays or significant acts \u2014 historical debates, courtroom trials or ceremonies \u2014 showcasing their knowledge and creativity.',
          'Evaluation focuses on understanding of the event, accuracy of representation, speaking and acting style, and overall presentation quality. Teams should choose a scene of personal significance and historical relevance, use props well and rehearse with feedback. The delegate cap is three.'
        ]
      },
      {
        no: '25',
        title: 'Xenophon\u2019s Labyrinth',
        compulsory: true,
        team: '15 questions \u00b7 no cap',
        body: [
          'The compulsory category for the wing: historical trivia across three sub-topics \u2014 the history of Pakistan, world history, and international culture and geopolitics. Each team faces fifteen questions, five from each sub-topic.',
          'Preparation means working through the key events, figures and milestones of Pakistan\u2019s history from pre-independence to the present, the major global events, movements and revolutions, and the cultural exchanges and geopolitical shifts behind international affairs.',
          'Reliable historical texts, group discussion and mock quizzes under timed conditions all help. A tie is settled by a buzzer round. There is no delegate cap.'
        ]
      },
      {
        no: '26',
        title: 'Explorer\u2019s Arena',
        compulsory: true,
        team: '2\u20133 delegates per team',
        body: [
          'A two-round team competition testing geographical knowledge, map interpretation, spatial reasoning and problem-solving.',
          'Round one is a Jeopardy-style geography quiz covering physical geography, human geography, climate and environment, and cartography and geographical knowledge. Questions carry different difficulty and point values; wrong answers may be deducted.',
          'Round two gives teams a map of geographical clues and asks them to determine locations, features, routes or destinations using direction, coordinates, map symbols, scale and distance, all within a time limit.',
          'Judging covers geographical knowledge and accuracy, problem-solving, time management, teamwork and communication.'
        ]
      },
      {
        no: '27',
        title: 'Recyclorama',
        compulsory: false,
        team: 'Up to 4 delegates per team',
        body: [
          'A two-round team game with a maximum of four delegates per team.',
          'In round one, teams receive individual geographical problems to present on. Presentations run five to seven minutes, followed by questions from judges and fellow delegates. Marking covers the presentation, the solution and the delivery; the judges decide whether the round eliminates teams, and otherwise its points carry into round two.',
          'Round two hands teams an on-the-spot geography project to build in the time allowed \u2014 urban planning and sustainable cities, climate change impact and mitigation, border disputes and refugee routes, or natural disaster response plans. Basic materials are provided, and teams present their project and how it works.'
        ]
      },
      {
        no: '28',
        title: 'Urban Odyssey',
        compulsory: false,
        team: '2\u20133 delegates per team',
        body: [
          'A city-planning challenge in which teams act as urban planners designing a sustainable, resilient city from a given geographical and urban scenario.',
          'Round one provides a scenario covering population growth, geography, climate, hazards, settlements, resources and transport. Teams produce a paper-based city plan setting out housing, industry, transport, water supply and infrastructure, with brief explanations.',
          'Round two turns that plan into a physical model using cardboard, paper, tape, glue and ice-cream sticks, plus optional personal materials. Teams present the model and explain how it answers the scenario.',
          'Judging covers geographical reasoning, land-use planning, response to the scenario, infrastructure and transport planning, environmental sustainability, spatial efficiency, model accuracy and presentation.'
        ]
      },
      {
        no: '29',
        title: 'The Great Supply Chain Challenge',
        compulsory: false,
        team: '2\u20133 delegates per team',
        body: [
          'A strategic resource-management challenge: teams acquire resources at auction, trade with one another and use what they hold to answer a series of scenarios.',
          'Round one gives every participant the same budget in fake currency. Resources are auctioned one by one, with participants bidding strategically on value and usefulness; the highest bid wins the resource, and the round ends when everything is sold.',
          'Round two presents scenarios that must be handled with the resources acquired. Participants trade and negotiate to get what they need, manage their stock efficiently and decide how best to deploy it. Assessment covers the quality of trades, resource management and decision-making.'
        ]
      }
    ]
  }
];

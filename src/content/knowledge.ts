export interface Knowledge {
  /** One or two sentences: what it is. Must stand alone when quoted. */
  about: string;
  /** What people usually come for: 2 to 5 short noun phrases. */
  concerns: readonly string[];
  /** Who it may suit, one or two sentences. Never confirms candidacy. */
  suits: string;
  /** What the doctor will want to know first: 3 to 6 short phrases (conditions needing further assessment). */
  tell: readonly string[];
  sessions?: string;
  /** Common temporary reactions, and when results settle if the source says so. */
  recovery: string;
  /** Signs that need prompt medical attention, when the source lists them. */
  urgent?: string;
  /** Preparation and aftercare, one to three sentences. */
  care: string;
  /** Questions people ask that the fields above do not already answer. May be empty. */
  questions: readonly { question: string; answer: string }[];
}

export const knowledge: Partial<Record<string, Knowledge>> = {
  rhinoplasty: {
    about:
      'Rhinoplasty, also called nose surgery, changes the shape, size or proportions of the nose to suit your facial features. It may involve the nasal bridge, the tip or other parts of the nose, and some procedures also address structural or breathing concerns after medical assessment.',
    concerns: [
      'A low or flat nasal bridge',
      'A tip that looks broad, rounded or droopy',
      'A nose that looks too wide or too prominent',
      'Nasal asymmetry or proportions that feel unbalanced',
      'Concerns after a previous nose surgery',
    ],
    suits:
      'Rhinoplasty may suit people in suitable general health who have specific, realistic goals and understand the benefits, risks, limits and recovery. Only the doctor can say whether it suits you, after a consultation and assessment.',
    tell: [
      'Medical conditions that are not under control',
      'Medicines or supplements, including blood thinners',
      'Pregnancy or possible pregnancy',
      'An active infection or inflammation in the nose',
      'A previous nose surgery or an existing nasal implant',
      'Breathing difficulties',
    ],
    recovery:
      'Swelling, bruising and congestion are common after rhinoplasty. The nose refines gradually as swelling goes down. The tip can take longer, and so can healing after revision rhinoplasty. Your doctor tells you what to expect for your own healing.',
    urgent:
      'Contact the clinic right away if you have severe or worsening pain, heavy bleeding, signs of infection or any symptom that feels urgent. If bleeding will not stop or you have trouble breathing, go to the nearest emergency room.',
    care: 'You have a consultation and medical assessment before surgery, including any necessary tests. After surgery, wound care and scheduled check-ups are part of your recovery.',
    questions: [
      {
        question: 'When will I see the final result of rhinoplasty?',
        answer:
          'You see the first changes in nasal shape early, and the nose then refines slowly as swelling goes down. The tip may take longer, and healing can take longer after revision rhinoplasty. Your doctor gives you a timeline for your own case at your consultation and follow-up visits.',
      },
      {
        question: 'How much does rhinoplasty cost?',
        answer:
          'Rhinoplasty pricing depends on your goals, your nasal anatomy and the surgical approach the doctor recommends. A consultation is needed to discuss suitable options and give you an appropriate quotation. Our team can help you schedule a consultation.',
      },
      {
        question: 'What is the difference between a silicone and a Gore-Tex nose implant?',
        answer:
          'Both silicone and Gore-Tex nose implants can add height and definition to the nasal bridge. Silicone is smooth and solid, and can be carved to the height and contour planned for your profile. Gore-Tex is softer and more flexible than silicone, and is also used to build up the height and shape of the bridge.',
      },
      {
        question: 'Which nose implant suits me?',
        answer:
          'Which nose implant suits you depends on your nose, not on the material. The doctor looks at your anatomy, the look you hope for, whether your tip calls for a different technique, and how the nose sits with the rest of your face.',
      },
    ],
  },

  blepharoplasty: {
    about:
      'Blepharoplasty is eyelid surgery that removes or repositions excess skin and, when appropriate, fat around the eyelids. It aims to improve how the eyelids look while keeping a natural appearance.',
    concerns: [
      'Excess eyelid skin',
      'Drooping upper eyelids',
      'Under-eye bags',
      'Absent or poorly defined eyelid creases',
      'Eyelid contours that make the eyes look tired',
    ],
    suits:
      'Blepharoplasty may suit people with excess eyelid skin, drooping eyelids or under-eye bags who have realistic expectations. The doctor decides after an assessment whether surgery is suitable for you.',
    tell: [
      'Dry eyes',
      'Significant eye conditions',
      'Difficulty closing the eyelids fully',
      'Previous eyelid surgery',
      'Bleeding disorders',
      'Medicines that affect bleeding',
    ],
    sessions:
      "Blepharoplasty is usually one surgical procedure per planned treatment, with follow-up visits during recovery. Whether upper and lower eyelid surgery can be combined depends on the doctor's assessment.",
    recovery:
      'Swelling, bruising, tightness, temporary discomfort, and temporary dryness or irritation may occur. Incision scars may take time to mature. Your doctor tells you what to expect for your own healing.',
    urgent:
      'Vision changes, severe eye pain or rapidly increasing swelling need urgent medical assessment. For any of these, go to the nearest emergency room right away, then let the clinic know.',
    care: "Follow the surgeon's instructions about medications, pre-operative assessment and preparation. After surgery, follow the instructions for wound care, prescribed medication, activity and follow-up visits, and do not stop prescribed medication without medical advice.",
    questions: [
      {
        question: 'What is the difference between upper and lower blepharoplasty?',
        answer:
          'Upper blepharoplasty is also called double eyelid surgery, and lower blepharoplasty is surgical eye bag removal. Upper eyelid surgery looks at concerns such as drooping upper eyelids. Lower eyelid surgery looks at under-eye bags. Which one you consider depends on your concern.',
      },

      {
        question: 'When will I see the result of blepharoplasty?',
        answer:
          'Results show gradually as swelling goes down, and the timing differs from person to person. Your doctor gives you a timeline at your consultation and follow-up visits.',
      },
      {
        question: 'Does blepharoplasty leave scars?',
        answer:
          'Blepharoplasty can leave incision scars, and they may take time to mature. Recovery varies from patient to patient, so the doctor explains what to expect for you.',
      },
    ],
  },

  liposuction: {
    about:
      'Liposuction is a surgical procedure that removes excess fat from specific areas of the body to improve contour and proportions. Common areas include the abdomen, flanks, arms, thighs, and the chin or neck. It is for body shaping, not overall weight loss.',
    concerns: [
      'Stubborn fat pockets that stay despite diet and exercise',
      'Abdominal fat and flanks',
      'Upper arms and thighs',
      'Excess fat under the chin or along the neck',
      'More balanced body proportions',
    ],
    suits:
      'Liposuction may suit people in suitable general health who have localized fat they want to address and understand that it is not a substitute for weight loss. The doctor decides after assessing your body type, medical history and goals.',
    tell: [
      'Pregnancy, or medical conditions that are not under control',
      'Medicines or supplements that affect bleeding, healing or anesthesia',
      'Big weight changes, or expecting major weight loss',
      'Significant loose skin',
      'Smoking or vaping',
      'A history of blood clots or earlier surgery in the treatment area',
    ],
    recovery:
      'Swelling, bruising, soreness, numbness and temporary changes in sensation are common after liposuction, and small incision scars may remain. You may notice a change in shape early on, but swelling can take weeks or months to settle before the final contour shows. Compression garments may be required.',
    urgent:
      'Contact the clinic if you have worsening pain, increasing redness, fever, unusual discharge or other unexpected symptoms. Severe shortness of breath, chest pain, fainting or other emergency symptoms need immediate medical attention.',
    care: "Before surgery, each zone is marked by hand, so contouring follows your natural lines. Afterward, follow the surgeon's instructions about activity, wound care, compression garments, medication and your return to normal routines, and attend your follow-up visits so the doctor can check your healing and the developing contours.",
    questions: [
      {
        question: 'How long does it take to recover from liposuction?',
        answer:
          "Recovery from liposuction varies with the treatment area and the extent of surgery. Swelling, bruising and soreness are common, and swelling can take weeks or months to settle. Follow your surgeon's instructions on activity, wound care and compression garments, and attend your follow-up visits.",
      },
      {
        question: 'Is liposuction a way to lose weight?',
        answer:
          'No, liposuction is for body shaping, not overall weight loss. It removes fat from specific areas to improve contour and proportions. It does not treat every cause of fullness or loose skin.',
      },
      {
        question: 'Does liposuction hurt?',
        answer:
          'Liposuction is done with anesthesia to keep you comfortable during the procedure. Afterward you may have soreness, swelling and bruising, similar to muscle soreness after an intense workout. These are expected during recovery, and the team gives you medications and aftercare instructions to help manage discomfort.',
      },
      {
        question: 'How much does liposuction cost?',
        answer:
          'Liposuction pricing depends on the treatment area, the extent of fat removal and the surgical plan. The doctor assesses your concerns and discusses the recommended approach and the corresponding fees during your consultation. Our team can help you arrange an appointment.',
      },
    ],
  },

  'breast-augmentation': {
    about:
      'Breast augmentation is surgery intended to increase breast size or improve breast shape, commonly using breast implants. The technique and implant options are discussed during your consultation.',
    concerns: [
      'Increasing breast volume',
      'Improving breast shape or proportions',
      'Differences in breast size',
    ],
    suits:
      'Breast augmentation may suit adults who have realistic expectations and understand the benefits and risks of surgery. The surgeon decides after an assessment whether it is suitable for you.',
    tell: [
      'Pregnancy or breastfeeding',
      'An active infection',
      'Unexplained breast changes or lumps',
      'Significant medical conditions or bleeding risks',
      'Medicines that may affect surgery',
      'Previous breast surgery',
    ],
    sessions:
      "Breast augmentation is usually one surgical procedure, followed by scheduled post-operative monitoring and follow-up visits. Additional procedures may be considered only after the surgeon's assessment.",
    recovery:
      'Temporary pain, swelling, bruising, tightness, and changes in breast or nipple sensation may occur. Recovery varies by patient and surgical technique.',
    urgent:
      'Increasing redness, fever, unusual discharge, severe or worsening pain, or sudden breast swelling needs prompt medical assessment.',
    care: "Complete the consultation, medical assessment and pre-operative tests. Follow the surgeon's instructions about medications, fasting and preparation. After surgery, follow the instructions for wound care, activity, prescribed medication, support garments if recommended, and follow-up visits.",
    questions: [],
  },

  'hair-transplant': {
    about:
      'A hair transplant moves hair follicles from a donor area, usually the back or sides of the scalp, to areas with thinning or hair loss. The goal is to improve hair coverage and create a natural-looking hairline.',
    concerns: [
      'Hair thinning',
      'A receding hairline',
      'Pattern hair loss',
      'Areas with reduced hair density',
    ],
    suits:
      'A hair transplant depends on the cause and pattern of your hair loss and on having enough donor hair. It may suit people with suitable donor hair, a hair loss pattern that can be assessed and planned, and realistic expectations. The doctor decides after an assessment.',
    tell: [
      'Sudden or unexplained hair loss',
      'An active scalp infection or inflammation',
      'Significant medical conditions or bleeding risks',
      'Hair loss that is still changing',
      'Medicines you take',
      'A previous hair transplant',
    ],
    sessions:
      'A hair transplant is often one procedure, although larger treatment areas or individual goals may need more than one session. The treating doctor decides the number of grafts and sessions.',
    recovery:
      'Temporary scalp swelling, redness, tenderness, scabbing and numbness may occur. Transplanted hairs commonly shed first, and new growth develops over the following months. Visible growth and final density take time and vary between patients.',
    urgent:
      'Increasing pain, spreading redness, fever, unusual discharge or other concerning symptoms need medical assessment.',
    care: "Follow the clinic's instructions about medications, smoking, scalp care and preparation before the procedure. Afterward, follow the instructions for washing the scalp, protecting the grafts, activity limits and follow-up visits. Do not adjust prescribed medications without medical advice.",
    questions: [
      {
        question: 'Will my transplanted hair fall out after a hair transplant?',
        answer:
          'Transplanted hairs commonly shed first after a hair transplant, and new growth then develops over the following months. Visible growth and final density take time and vary between patients.',
      },
    ],
  },

  'buccal-fat-removal': {
    about:
      'Buccal fat removal is a surgical procedure that removes some of the fat pads inside the cheeks to create a more defined facial contour. The result depends on your facial anatomy and the amount of fat removed.',
    concerns: [
      'Fullness in the lower cheeks',
      'A rounder facial look',
      'More definition in the mid to lower face',
    ],
    suits:
      'Buccal fat removal may suit adults with suitable facial anatomy and realistic expectations. The doctor decides after an assessment whether surgery is suitable for you.',
    tell: [
      'A naturally thin face',
      'Facial asymmetry',
      'Previous facial surgery',
      'An active oral or dental infection',
      'Bleeding risks',
      'Medical conditions that may affect healing',
    ],
    sessions:
      'Buccal fat removal is usually one surgical procedure, followed by scheduled post-operative assessments.',
    recovery:
      'Cheek swelling, bruising, soreness and temporary difficulty chewing comfortably may occur. Swelling may take several weeks to improve, and final facial contours take time to settle.',
    urgent:
      'Increasing swelling, fever, worsening pain or signs of infection need medical assessment. Severe or rapidly increasing facial swelling, difficulty breathing or swallowing, or uncontrolled bleeding needs urgent medical care.',
    care: "Complete the consultation and medical assessment. Follow the surgeon's instructions about medications, oral hygiene, diet and preparation. After surgery, follow the instructions for oral rinsing, wound care, food choices, activity limits and follow-up visits.",
    questions: [
      {
        question: 'Will buccal fat removal make my face a lot slimmer?',
        answer:
          'Buccal fat removal creates a more defined cheek contour, but the result depends on your facial anatomy and the amount of fat removed. If you hope for a much slimmer face, talk it through with the doctor first.',
      },
      {
        question: 'How long does swelling last after buccal fat removal?',
        answer:
          'Swelling after buccal fat removal may take several weeks to improve, and final facial contours take time to settle. Cheek swelling, bruising and soreness are common, and you may find chewing uncomfortable for a while.',
      },
    ],
  },

  'chin-augmentation': {
    about:
      "Chin augmentation improves chin projection and definition. It can be done with filler, without surgery, or with a silicone implant, which is surgery. The details below are for the implant: its size and placement are chosen from your facial anatomy and the surgeon's assessment.",
    concerns: [
      'A recessed or under-projected chin',
      'Limited chin definition',
      'Facial proportions that may benefit from more chin projection',
    ],
    suits:
      'Chin augmentation may suit adults who want better chin projection or facial balance and have realistic expectations. The surgeon decides after a consultation whether surgery is suitable for you.',
    tell: [
      'An active dental or oral infection',
      'Significant jaw or bite concerns',
      'Previous chin surgery or implants',
      'Bleeding risks',
      'Medical conditions that may affect healing',
      'A concern that may relate to jaw alignment',
    ],
    sessions:
      'Chin augmentation is usually one surgical procedure, followed by scheduled post-operative assessments. Revision or implant removal, if needed, requires a separate medical evaluation.',
    recovery:
      'Swelling, bruising, tightness, soreness and temporary changes in sensation around the chin or lower lip may occur. Recovery varies, and swelling gradually improves over the following weeks.',
    urgent:
      'Increasing redness, fever, worsening pain, implant exposure, or new or worsening numbness needs prompt medical assessment. Severe swelling, difficulty breathing or swallowing, or uncontrolled bleeding needs urgent medical attention.',
    care: "Complete the consultation and medical assessment. Follow the instructions about medications, oral hygiene and preparation. After surgery, follow the surgeon's instructions for wound care, eating, activity, medication and follow-up visits.",
    questions: [
      {
        question: 'How is the chin implant size chosen?',
        answer:
          "The size and placement of a chin implant are chosen from your facial anatomy and the surgeon's assessment. You can talk about implant size and type with the surgeon at your consultation.",
      },
      {
        question: 'Can a chin implant be removed or revised?',
        answer:
          'Revision or removal of a chin implant, if needed, requires a separate medical evaluation. Tell the surgeon at your consultation if you have had chin surgery or an implant before.',
      },
    ],
  },

  'tummy-tuck': {
    about:
      'A tummy tuck is surgery that removes excess skin and, when appropriate, tightens the abdominal wall to improve the shape and firmness of the abdomen. It is not a substitute for weight loss.',
    concerns: [
      'Excess abdominal skin',
      'Loose skin after significant weight loss or pregnancy',
      'Abdominal contour concerns',
      'Abdominal muscle separation, which needs assessment',
    ],
    suits:
      'A tummy tuck may suit adults with realistic goals, a relatively stable weight, and excess abdominal skin or contour concerns. The surgeon decides after an assessment whether surgery is suitable for you.',
    tell: [
      'Pregnancy or plans for pregnancy',
      'Unstable weight',
      'Smoking or vaping',
      'Medical conditions that are not under control',
      'A history of blood clots',
      'Previous abdominal surgery',
    ],
    sessions:
      'A tummy tuck is usually one surgical procedure, followed by scheduled post-operative monitoring and follow-up visits.',
    recovery:
      'Swelling, bruising, tightness, soreness and temporary changes in sensation may occur. A permanent scar along the lower abdomen is expected. Recovery can take several weeks, and the scar and abdominal contour continue to mature over time.',
    urgent:
      'Chest pain, severe shortness of breath, fainting or other emergency symptoms need immediate medical attention.',
    care: "Follow your surgeon's instructions before and after surgery, and attend every follow-up visit.",
    questions: [
      {
        question: 'Will a tummy tuck leave a scar?',
        answer:
          'Yes, a tummy tuck leaves a permanent scar along the lower abdomen. The scar and the abdominal contour continue to mature over time.',
      },
      {
        question: 'Is a tummy tuck a way to lose weight?',
        answer:
          'No, a tummy tuck is not a substitute for weight loss. It removes excess skin and, when appropriate, tightens the abdominal wall to improve the shape and firmness of the abdomen.',
      },
    ],
  },

  facelift: {
    about:
      'A facelift, also called rhytidectomy, is a surgical procedure that lifts and repositions facial tissues and addresses excess skin to improve facial contour and reduce the look of sagging. The technique depends on your anatomy and goals.',
    concerns: [
      'Facial skin laxity',
      'Sagging cheeks',
      'Reduced jawline definition',
      'Visible signs of facial aging',
    ],
    suits:
      'A facelift may suit adults who are concerned about facial sagging or loss of definition and have realistic expectations. The surgeon decides after an assessment whether surgery is suitable for you.',
    tell: [
      'Medical conditions that are not under control',
      'Bleeding risks or medicines that may affect surgery',
      'Smoking or vaping',
      'Previous facial surgery',
      'Conditions that may affect healing',
    ],
    sessions:
      'A facelift is usually one surgical procedure, followed by scheduled post-operative monitoring and follow-up visits. Additional procedures are considered individually.',
    recovery:
      'Swelling, bruising, tightness, soreness, temporary numbness, and scars around the surgical incision sites may occur. Recovery varies, and swelling and scars gradually improve over time.',
    urgent:
      'Severe or rapidly increasing swelling, uncontrolled bleeding, facial weakness or other concerning symptoms need prompt medical assessment.',
    care: "Complete the consultation, medical assessment and pre-operative tests. Follow the surgeon's instructions about medications, smoking cessation and preparation. After surgery, follow the instructions for wound care, head elevation, activity limits, medication and follow-up visits.",
    questions: [
      {
        question: 'Does a facelift leave scars?',
        answer:
          'A facelift leaves scars around the surgical incision sites. Recovery varies, and swelling and scars gradually improve over time.',
      },
      {
        question: 'Can a facelift be combined with other procedures?',
        answer:
          'Whether a facelift can be combined with other procedures is a question for the surgeon. Additional procedures are considered individually after assessment.',
      },
    ],
  },

  botox: {
    about:
      "Botox is an injectable treatment that temporarily relaxes selected muscles to soften expression lines. The treatment area and dose depend on your needs and the doctor's assessment.",
    concerns: [
      'Forehead lines',
      'Frown lines',
      "Crow's feet",
      'Selected aesthetic concerns, depending on your plan',
    ],
    suits:
      'Botox may suit adults who want a temporary improvement in expression lines and have realistic expectations. A qualified provider decides after an assessment whether treatment is suitable for you.',
    tell: [
      'Pregnancy or breastfeeding',
      'A neuromuscular condition',
      'An infection at the injection site',
      'Allergies',
      'Medicines you take',
      'Previous adverse reactions',
    ],
    sessions:
      'Botox is usually one treatment session, with results commonly lasting around 3 to 4 months. Repeat treatment may be considered after assessment, and timing varies by patient and product.',
    recovery:
      'Temporary redness, swelling, bruising, tenderness or headache may occur. Temporary eyelid or eyebrow drooping can occur in some cases. Results usually begin appearing within 3 to 7 days, with full effects commonly visible within 2 weeks.',
    urgent: 'Difficulty breathing or swallowing, or generalized weakness, needs urgent medical attention.',
    care: "Tell the provider about your medical conditions, allergies and medications. Follow the provider's instructions before and after treatment, avoid rubbing or massaging treated areas, and follow any specific activity instructions from the clinic.",
    questions: [
      {
        question: 'How long does Botox last?',
        answer:
          'Botox results commonly last around 3 to 4 months. The effect is temporary, and the timing of repeat treatment varies by patient and product.',
      },
      {
        question: 'How soon does Botox start to work?',
        answer:
          'Botox results usually begin appearing within 3 to 7 days, with full effects commonly visible within 2 weeks.',
      },
    ],
  },

  'dermal-fillers': {
    about:
      "Dermal fillers are injectable products used to add volume, improve selected facial contours or soften certain lines. The product, amount and injection sites depend on the treatment area and the doctor's assessment.",
    concerns: ['Loss of facial volume', 'Shallow folds', 'Lip volume', 'Selected facial contours'],
    suits:
      'Dermal fillers may suit adults who want a specific, realistic improvement and understand the benefits, limits and risks of injectable treatment. The doctor decides after an assessment whether treatment is suitable for you.',
    tell: [
      'Pregnancy or breastfeeding',
      'An active infection or inflammation near the treatment area',
      'Allergies, including severe allergic reactions',
      'Bleeding risks',
      'Previous fillers or complications',
      'Medicines you take',
    ],
    sessions:
      'Dermal fillers are often one treatment session, with a follow-up or touch-up considered when appropriate. The amount of product and the need for more treatment vary by patient, treatment area and filler type.',
    recovery:
      'Temporary swelling, bruising, redness, tenderness and small lumps may occur. Changes are often noticeable immediately, although the final appearance becomes clearer once swelling settles.',
    urgent:
      'Rare but serious complications include vascular occlusion, which can damage tissue or affect vision. Severe or unusual pain, blanching or discoloration of the skin, or any visual disturbance after treatment needs immediate medical assessment.',
    care: "Tell the provider about previous fillers, medical conditions, allergies and medications. Follow the clinic's instructions for preparation and aftercare, and avoid touching or pressing the treated area unless the provider tells you to.",
    questions: [
      {
        question: 'When will I see the result of dermal fillers?',
        answer:
          'Changes from dermal fillers are often noticeable immediately. The final appearance becomes clearer once swelling settles.',
      },
    ],
  },

  biostimulators: {
    about:
      "Biostimulators are treatments designed to stimulate your body's collagen production or support skin quality over time. Results develop gradually and depend on the product, the treatment area and your own response.",
    concerns: [
      'Reduced skin firmness',
      'Fine lines',
      'Loss of facial volume',
      'Skin quality and facial aging',
    ],
    suits:
      'Biostimulators may suit adults who want gradual improvement in skin quality or selected facial contours and have realistic expectations. The provider decides after an assessment whether treatment is suitable for you.',
    tell: [
      'Pregnancy or breastfeeding',
      'An active infection or inflammation in the treatment area',
      'Allergies or bleeding risks',
      'Previous implants, fillers or complications in the planned area',
      'Medicines and previous aesthetic treatments',
    ],
    sessions:
      "The number of sessions and the intervals depend on the specific biostimulator and your treatment plan. The provider sets the schedule from the product's instructions and your needs.",
    recovery:
      'Temporary swelling, redness, bruising, tenderness or lumps at the injection site may occur. Some products carry a risk of delayed nodules or other complications.',
    urgent:
      'Increasing pain, unusual discoloration, or lumps that persist or get worse should be assessed by the doctor.',
    care: 'Tell the provider about your medical conditions, allergies, medications and previous aesthetic treatments. Follow the product-specific preparation and aftercare instructions. Massage the area only if you are specifically told to for the product used.',
    questions: [
      {
        question: 'How fast do biostimulator results appear?',
        answer:
          'Biostimulator results develop gradually. They depend on the product, the treatment area and your own response.',
      },
    ],
  },

  threads: {
    about:
      'A thread lift uses temporary medical threads placed beneath the skin to provide lifting or support. Some threads are meant to stimulate collagen production. Results and how long they last depend on the thread type and your treatment plan.',
    concerns: [
      'Mild facial sagging',
      'Reduced facial definition',
      'Selected concerns about facial contour or skin firmness',
    ],
    suits:
      'A thread lift may suit adults with realistic expectations who want improvement in selected areas of facial laxity. A qualified provider decides after an assessment whether treatment is suitable for you.',
    tell: [
      'An active infection',
      'Bleeding risks',
      'Allergies',
      'Previous threads or facial implants',
      'Significant skin laxity',
      'Conditions that may affect healing',
    ],
    sessions:
      "A thread lift is usually one treatment session at first. Repeat treatment depends on the thread type, your results and the provider's assessment.",
    recovery: 'Temporary swelling, bruising, tenderness, tightness, dimpling or mild asymmetry may occur.',
    urgent:
      'Persistent pain, visible or exposed threads, increasing redness or signs of infection need medical assessment.',
    care: "Follow the provider's instructions about medications, skin preparation, facial movement, sleeping position and activity limits. Avoid touching or pressing the treated area unless you are told to.",
    questions: [
      {
        question: 'How long do thread lift results last?',
        answer:
          "How long thread lift results last depends on the thread type and your treatment plan. The threads are temporary, and repeat treatment depends on your results and the provider's assessment.",
      },
    ],
  },

  'fractional-co2-laser': {
    about:
      'CO2 laser skin resurfacing uses focused light energy to treat targeted layers of skin and stimulate a healing response. It may improve selected texture concerns, and the settings depend on your skin and the condition being treated.',
    concerns: [
      'Selected acne scars',
      'Uneven skin texture',
      'Fine lines',
      'Certain superficial skin irregularities',
    ],
    suits:
      'CO2 laser treatment may suit adults with a suitable skin concern who understand the recovery needs and risks of laser resurfacing. A qualified provider assesses your skin type and pigmentation risk first.',
    tell: [
      'An active skin infection',
      'A history of cold sores',
      'A tendency to form keloids',
      'Slow wound healing',
      'Recent tanning',
      'Medicines or conditions that affect healing or sun sensitivity',
    ],
    sessions:
      "Some concerns may be treated in one session, while others need several. The plan depends on the device, the treatment intensity, your skin concern and the provider's assessment.",
    recovery:
      'Redness, swelling, sensitivity, peeling and temporary skin crusting may occur. More intensive treatments may need longer healing.',
    urgent:
      'Infection, worsening pain, blistering, persistent redness, or new or worsening pigmentation needs medical assessment.',
    care: "Follow the provider's instructions about skincare products, sun exposure and preparation. After treatment, use only the recommended wound care and skincare products, protect your skin from sunlight, and avoid picking or peeling treated skin.",
    questions: [
      {
        question: 'How do I care for my skin after CO2 laser?',
        answer:
          'After CO2 laser treatment, use only the recommended wound care and skincare products, protect your skin from sunlight, and avoid picking or peeling treated skin. Redness, swelling, sensitivity and peeling may occur while you heal.',
      },
    ],
  },

  'scar-treatment': {
    about:
      'Scar treatment is planned around the type of scar. For some scars, the doctor may suggest surgical scar revision, which may involve removing and closing scar tissue or using another surgical technique to improve how the scar looks or works. A scar may improve but cannot always be eliminated completely.',
    concerns: [
      'Scars that are widened or irregular',
      'Raised or depressed scars',
      'Scars that bother you cosmetically',
    ],
    suits:
      'Surgical scar revision may suit adults with a stable scar who want improvement and understand that the final appearance depends on the scar, its location, their skin type and healing. The doctor decides after an assessment.',
    tell: [
      'An active infection',
      'A tendency to develop keloids',
      'Slow wound healing',
      'Medical conditions that are not under control',
      'A scar that is still maturing',
      'A skin lesion that looks suspicious or is changing',
    ],
    sessions:
      'Scar revision is often one procedure, although some scars may need staged treatment or additional procedures.',
    recovery:
      'Temporary swelling, bruising, tenderness, redness and a new surgical scar may occur. The revised scar continues to mature over several months and may remain visible.',
    urgent: 'Contact the clinic about signs of infection or wound separation.',
    care: "Follow the doctor's instructions for wound care, activity, sun protection, scar care and follow-up. Do not apply unapproved products to a healing wound.",
    questions: [
      {
        question: 'Can scar revision remove a scar completely?',
        answer:
          'Scar revision may improve a scar, but it cannot always remove it completely. The final appearance depends on the scar, its location, your skin type and healing.',
      },
      {
        question: 'Can any skin mark be treated with scar revision?',
        answer:
          'No, a skin lesion that looks suspicious or is changing needs diagnostic assessment rather than cosmetic revision alone. Scars that are still maturing also need further assessment.',
      },
    ],
  },

  'ear-surgery': {
    about:
      'Ear surgery at Shinka includes otoplasty, which reshapes or repositions the ears, and earlobe repair, a minor procedure that reshapes and closes a torn or stretched earlobe. The technique depends on your ear anatomy and the extent of the damage.',
    concerns: [
      'Prominent ears',
      'Concerns about ear shape or symmetry',
      'Torn or split earlobes',
      'Elongated piercing holes',
    ],
    suits:
      'Ear surgery may suit adults who want to improve ear shape or prominence, or restore an earlobe after an injury or stretched piercing, and who have realistic expectations. The doctor decides after an assessment whether surgery is suitable for you.',
    tell: [
      'An active ear infection',
      'Bleeding risks',
      'Slow wound healing',
      'Previous ear surgery',
      'Significant asymmetry or loss of earlobe tissue',
      'A history of keloids',
    ],
    sessions:
      'Otoplasty is usually one surgical procedure, followed by scheduled post-operative assessments. Earlobe repair is usually one procedure, followed by a wound review.',
    recovery:
      'After otoplasty, swelling, bruising, tenderness, temporary numbness and discomfort may occur, and a protective headband may be recommended. Final results develop as swelling subsides. After earlobe repair, mild swelling, bruising, tenderness and a small scar may occur, and healing time varies with the extent of the repair.',
    urgent:
      'After otoplasty, severe or increasing pain, rapidly increasing swelling, bleeding, fever or signs of infection need prompt medical assessment.',
    care: "For otoplasty, complete the consultation and medical assessment, keep the area clean, protect the ears from pressure or injury, wear a headband if prescribed, and attend follow-up visits. For earlobe repair, follow the doctor's wound care instructions, avoid pressure or pulling on the earlobe, and do not re-pierce it until the doctor clears you.",
    questions: [
      {
        question: 'When can I have my ear re-pierced after earlobe repair?',
        answer:
          'You can have your ear re-pierced after earlobe repair only when the doctor clears you. The doctor decides the timing after healing.',
      },
      {
        question: 'Will I wear a headband after otoplasty?',
        answer:
          'A protective headband may be recommended after otoplasty, and you wear it if it is prescribed. Protect your ears from pressure or injury while they heal, and attend your follow-up visits.',
      },
    ],
  },

  'rejuran-healer': {
    about:
      'Rejuran Healer is a skin booster, an injectable treatment designed to improve skin hydration, texture and overall appearance. The benefits you can expect depend on your skin.',
    concerns: ['Dehydrated-looking skin', 'Dullness', 'Uneven skin texture', 'Fine lines'],
    suits:
      'Rejuran Healer may suit adults who want better skin hydration or texture and have realistic expectations. A qualified provider decides after an assessment whether treatment is suitable for you.',
    tell: [
      'Pregnancy or breastfeeding',
      'An active skin infection or inflammation',
      'Allergies',
      'Bleeding risks',
      'Complications from previous injectable treatments',
    ],
    sessions:
      'The number and spacing of sessions depend on your skin concerns. The provider recommends a plan after assessing you.',
    recovery:
      'Temporary redness, swelling, tenderness, bruising or small bumps at the injection sites may occur.',
    urgent:
      'Severe pain, unusual skin discoloration, visual symptoms or rapidly worsening swelling needs immediate medical assessment.',
    care: "Tell the provider about your medical conditions, allergies, medications and previous injectable treatments. Follow the clinic's preparation and aftercare instructions, and avoid touching or pressing the treated areas unless advised.",
    questions: [],
  },

  profhilo: {
    about:
      'Profhilo is a skin booster treatment given by injection to support skin hydration, texture and overall appearance. The benefits you can expect depend on your skin.',
    concerns: ['Reduced skin radiance', 'Fine lines', 'Dry or dull-looking skin', 'Uneven skin texture'],
    suits:
      'Profhilo may suit adults who want an improvement in skin hydration or texture and have realistic expectations. A qualified provider decides after an assessment whether treatment is suitable for you.',
    tell: [
      'Pregnancy or breastfeeding',
      'Skin infection or inflammation',
      'Allergies or bleeding risks',
      'Complications after earlier injectables',
    ],
    sessions:
      'The number and spacing of sessions depend on your skin concerns. The provider recommends a plan after assessing you.',
    recovery:
      'Temporary redness, swelling, tenderness, bruising or small bumps where the product was injected may occur.',
    urgent:
      'Severe pain, unusual skin discoloration, visual symptoms or rapidly worsening swelling needs immediate medical assessment.',
    care: "Share your medical conditions, allergies, medications and any earlier injectable treatments with the provider. Follow the clinic's preparation and aftercare guidance, and do not press or rub the treated areas unless you are advised to.",
    questions: [],
  },

  'body-shaping-treatments': {
    about:
      'Body shaping treatments at Shinka are non-surgical options for selected shaping, muscle or skin firmness concerns. They can include EMS muscle stimulation, radiofrequency (RF) skin tightening, Exilift skin tightening and body contouring, and injections that reduce small pockets of fat.',
    concerns: [
      'Low muscle definition',
      'Mild skin laxity',
      'Concerns about skin firmness or texture',
      'Selected body contouring concerns',
    ],
    suits:
      'These treatments may suit adults who want non-surgical improvement, have realistic expectations and meet the safety requirements of the device. A screening assessment comes first.',
    tell: [
      'Implants or implanted electronic devices',
      'Pregnancy',
      'Medical conditions',
      'Skin conditions',
      'Your medical history',
    ],
    sessions:
      'The number and spacing of sessions depend on the device, the treatment area and your goals. A series of sessions may be recommended, and the clinic confirms the schedule.',
    recovery:
      'Downtime is usually minimal. Temporary muscle soreness, fatigue, redness, warmth, tenderness, swelling or discomfort may occur, depending on the device. Changes may develop gradually over several weeks, and some people notice changes after a series of sessions. Results vary by device and individual response. Burns are possible with radiofrequency if treatment is performed incorrectly.',
    care: 'A screening assessment is required before treatment to check suitability and device-specific contraindications. Tell the provider about your medical history, skin condition, implants and electronic devices.',
    questions: [
      {
        question: 'Is EMS muscle stimulation a substitute for exercise?',
        answer:
          'No, EMS muscle stimulation is not a substitute for exercise or weight management. It uses electrical stimulation to activate muscles and may support muscle conditioning.',
      },
      {
        question: 'How soon do radiofrequency skin tightening results show?',
        answer:
          'Radiofrequency skin tightening changes may develop gradually over several weeks as the skin responds to treatment. Results vary by device and individual.',
      },
      {
        question: 'Who may need to avoid EMS treatment?',
        answer:
          'People with implanted electronic devices, pregnancy or certain medical conditions may need to avoid EMS treatment or get medical clearance first. A screening assessment checks this before treatment.',
      },
    ],
  },
};

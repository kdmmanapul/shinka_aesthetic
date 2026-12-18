export interface Question {
  question: string;
  answer: string;
  /** In-site link that helps next. */
  link?: {
    href:
      | '/consultation'
      | '/services'
      | '/about-us'
      | '/proof-gallery'
      | '/procedures/rhinoplasty'
      | '/procedures/blepharoplasty'
      | '/procedures/liposuction'
      | '/procedures/botox'
      | '/procedures/dermal-fillers';
    label: string;
  };
}

/** The questions most people have before a first visit, for the home page. */
const FIRST = [
  'Is there a consultation fee?',
  'How is the price of a procedure decided?',
  'Can I pay in installments?',
  'How long is recovery after surgery?',
  'Can you promise a specific result?',
];

export const faq: readonly { id: string; title: string; questions: readonly Question[] }[] = [
  {
    id: 'booking',
    title: 'Booking and consultation',
    questions: [
      {
        question: 'Do I need a consultation before surgery?',
        answer:
          'Yes, every patient must have a consultation and assessment before surgery. This makes sure the procedure is appropriate for you and lets the doctor build a personal plan. At the consultation, the doctor talks through your concerns, medical history, goals and options, and explains the procedure, risks, expected results, costs and recovery.',
        link: { href: '/consultation', label: 'Book a consultation' },
      },
      {
        question: 'Is there a consultation fee?',
        answer:
          'Yes, there is a consultation fee. The team confirms the current amount when you book, and can help you arrange your appointment.',
      },
      {
        question: 'Can I have an online consultation?',
        answer:
          'Yes, when it suits your concern. The doctor may still need to see you in person before any surgery or treatment.',
      },
      {
        question: 'Can I walk in without an appointment?',
        answer:
          'Yes, walk-ins are welcome, subject to clinic availability. Appointments are highly encouraged, so you wait less and have enough time with the doctor. Please contact the clinic before you visit.',
      },
      {
        question: 'Can I have a treatment on the same day as my consultation?',
        answer:
          'Sometimes. Some treatments can be done the same day when the doctor finds them appropriate after assessing you. Surgery, and treatments that need advance preparation, must be scheduled ahead.',
      },
      {
        question: 'Can I message the clinic in Tagalog or Taglish?',
        answer: 'Yes. Message us in English, Tagalog or Taglish, whichever is easiest for you.',
      },
      {
        question: 'What should I tell the clinic before my consultation?',
        answer:
          'Before your consultation, tell the clinic your name, mobile number, the procedure or concern you have in mind, and your age. You can also share a photo of yourself and any inspiration photo, and your preferred date, time and consultation type. For rhinoplasty and liposuction, a short note about your main concern and the result you want helps the doctor. The doctor will also want to know your medical history, medicines including blood thinners, and whether you smoke or vape.',
      },
      {
        question: 'Can the doctor tell from my photo if I am suitable for a procedure?',
        answer:
          'No. The doctor needs to see you at a consultation before recommending anything. Photos you send only help the doctor prepare.',
        link: { href: '/consultation', label: 'Book a consultation' },
      },
    ],
  },
  {
    id: 'surgery-and-recovery',
    title: 'Surgery day and recovery',
    questions: [
      {
        question: 'Will I need tests before surgery?',
        answer:
          'Yes. Before surgery you have a medical assessment, the laboratory tests your doctor asks for and medical clearance. Your doctor tells you which tests apply to you.',
      },
      {
        question: 'What happens on the day of surgery?',
        answer:
          'On the day of surgery, you go through the necessary pre-operative checks and preparation, and then your procedure. After surgery, the medical team monitors your recovery and gives you instructions on wound care, activity restrictions, medication and follow-up. For liposuction, this includes compression garments. When you go home depends on your condition and the procedure performed.',
      },
      {
        question: 'Will I be awake during my procedure?',
        answer:
          'It depends on the procedure and the type of anesthesia, which your doctor explains beforehand. Anesthesia keeps you comfortable, and an anesthesiologist is arranged when needed.',
      },
      {
        question: 'Do I need someone with me on the day of surgery?',
        answer:
          "Yes, for major surgery such as rhinoplasty or liposuction, you must arrange a responsible adult companion for the day of surgery and to help you after discharge, as your surgeon instructs. If you receive sedation or general anesthesia, you must not drive yourself home or leave alone. For minor procedures, it depends on the procedure, the anesthesia and the doctor's assessment. Please tell the clinic in advance if you will bring a companion.",
      },
      {
        question: 'How long is recovery after surgery?',
        answer:
          'Recovery depends on the procedure and on how your body heals, so your doctor guides you for your own case. Swelling gradually improves over time, and complete healing and final results vary by procedure. The team guides you through recovery, from aftercare to follow-up consultations.',
        link: { href: '/services', label: 'See our services' },
      },
      {
        question: 'Is liposuction painful?',
        answer:
          'Liposuction is done with anesthesia, so you stay comfortable during the procedure. Afterward you may have soreness, swelling and bruising, similar to muscle soreness after an intense workout. These are expected during recovery, and the team gives you medications and aftercare instructions to help manage discomfort.',
        link: { href: '/procedures/liposuction', label: 'About liposuction' },
      },
      {
        question: 'When should I call the clinic after a procedure?',
        answer:
          'Call the clinic if you have worsening pain, increasing redness, unusual discharge, a fever or any other symptom that worries you. Tell the team when your procedure was done and how you feel. You can send a photo for the doctor to review.',
      },
      {
        question: 'What counts as an emergency after surgery?',
        answer:
          'Chest pain, difficulty breathing, fainting, heavy bleeding or severe pain need immediate medical attention. Go to the nearest emergency room, then let the clinic know.',
      },
    ],
  },
  {
    id: 'results',
    title: 'Results',
    questions: [
      {
        question: 'When will I see the results of my treatment?',
        answer:
          'How soon you see results depends on the treatment. After surgery such as rhinoplasty, eyelid surgery or liposuction, swelling settles gradually, and your doctor gives you a timeline for your own case. Botox usually starts to show within 3 to 7 days, with the full effect in about 2 weeks. Filler changes are often visible right away and become clearer once swelling settles. Some skin treatments give an early glow; others need several sessions.',
        link: { href: '/procedures/rhinoplasty', label: 'About rhinoplasty' },
      },
      {
        question: 'Can you promise a specific result?',
        answer:
          "No, a specific result cannot be promised. Every patient's anatomy and healing are different, and results vary from patient to patient. Your doctor plans your procedure personally and follows up with you carefully.",
      },
      {
        question: 'Will my results look natural?',
        answer:
          "Every plan at Shinka aims for a natural look, built around your own features and proportions. No result can be promised, and yours may differ from other patients'. Ask at your consultation what you can realistically expect.",
        link: { href: '/proof-gallery', label: 'Visit the proof gallery' },
      },
    ],
  },
  {
    id: 'cost',
    title: 'Cost and payment',
    questions: [
      {
        question: 'How is the price of a procedure decided?',
        answer:
          'The price depends on the treatment plan your doctor sets at your consultation. For rhinoplasty, it depends on your goals, your nasal anatomy and the surgical approach. For liposuction, it depends on the treatment area, the extent of fat removal and the surgical plan. For injectable treatments, it may depend on the product, the amount used and the treatment area.',
        link: { href: '/consultation', label: 'Book a consultation' },
      },
      {
        question: 'What payment methods do you accept?',
        answer: 'Shinka accepts cash, bank transfer, GCash, card and PayPal.',
      },
      {
        question: 'Can I pay in installments?',
        answer:
          'Major credit card installment options may be available, subject to the participating bank, card type, transaction amount and clinic terms. Please contact the clinic team to confirm current eligibility, installment periods, fees and any available promotions.',
      },
      {
        question: 'Do I need to pay to reserve a surgery date?',
        answer:
          'Yes. A reservation fee, a share of the quoted cost, is generally needed to secure a surgery date. It lets the clinic reserve the operating schedule, arrange an anesthesiologist when needed and prepare supplies. The fee is non-refundable if you cancel. If you need to move your date, tell us as early as possible: new dates depend on availability, and extra fees may apply. The team explains the balance and deadlines before you pay.',
      },
    ],
  },
  {
    id: 'visit',
    title: 'Getting here',
    questions: [
      {
        question: 'Where is Shinka located?',
        answer:
          'Shinka is on the Ground Floor of MidPark Towers, Howell Tower, 5201 Luz Drive corner Abueva Street, Aseana City, Parañaque City, Metro Manila. The clinic is beside Metrobank.',
      },
      {
        question: 'Is there parking near the clinic?',
        answer: 'Yes, there is paid parking at Parqal Mall and MidPark Towers.',
      },
      {
        question: 'I live outside Metro Manila or overseas. How do I arrange my visit?',
        answer:
          "Please contact Shinka in advance so the team can arrange your consultation and treatment schedule. Online consultations may be arranged when appropriate, subject to the doctor's assessment and the need for an in-person examination. If you are having surgery, you complete the required pre-operative assessment, laboratory tests and medical clearance first, and you allow enough time in Metro Manila for surgery, monitoring and follow-up visits. The doctor advises how long to stay. Online follow-up may be offered when appropriate, but it does not replace in-person examinations that are needed.",
        link: { href: '/consultation', label: 'Arrange a consultation' },
      },
      {
        question: 'What are your clinic hours?',
        answer:
          'Shinka is open Monday to Saturday, 9 AM to 6 PM. Holiday schedules may vary, so please contact the clinic ahead to confirm availability. Any changes to clinic hours or temporary closures are announced through the official channels.',
      },
    ],
  },
  {
    id: 'doctors',
    title: 'Our doctors',
    questions: [
      {
        question: 'Who performs the procedures at Shinka?',
        answer:
          "Shinka's doctors, Dr. John Christian M. Hermoso and Dr. Kristina Joy W. Caras, handle the clinic's services. Both are registered physicians in the Philippines.",
        link: { href: '/about-us', label: 'Meet the doctors' },
      },
      {
        question: "What training do Shinka's doctors have?",
        answer:
          'Both Dr. Hermoso and Dr. Caras have completed fellowship training in cosmetic surgery with the Philippine Academy of Aesthetic Surgery (PAAS).',
        link: { href: '/about-us', label: 'Meet the doctors' },
      },
      {
        question: 'Which doctor focuses on which procedures?',
        answer:
          "Dr. Kristina Joy W. Caras's main areas are rhinoplasty and blepharoplasty, and Dr. John Christian M. Hermoso's main area is body contouring. Both doctors handle the clinic's services.",
        link: { href: '/services', label: 'See our services' },
      },
    ],
  },
];

export const firstQuestions = faq
  .flatMap(({ questions }) => questions)
  .filter(({ question }) => FIRST.includes(question));

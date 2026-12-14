// Sample parse output matching the production schema.
// SYNTHETIC demo data, rewritten 2026-10-16. Nothing here comes from a real
// prescription; it exists so the UI can be built before API access.
export const SAMPLE_PARSE = {
  medicines: [
    {
      name: "Seclo",
      strength: "20mg",
      schedule_raw: "1+0+0",
      schedule: { morning: "1 capsule", noon: "none", night: "none" },
      instruction_note: "empty stomach",
      duration: "4 weeks",
      confidence: "high",
    },
    {
      name: "Napa",
      strength: "500mg",
      schedule_raw: "0+1+0",
      schedule: { morning: "none", noon: "1 tablet", night: "none" },
      instruction_note: null,
      duration: null,
      confidence: "high",
    },
    {
      name: "Vitacal",
      strength: "500mg",
      schedule_raw: "1+0+1",
      schedule: { morning: "1 tablet", noon: "none", night: "1 tablet" },
      instruction_note: "after food",
      duration: "1 month",
      confidence: "medium",
    },
    {
      name: "Cardioplex",
      strength: "2.5mg",
      schedule_raw: "0+0+1",
      schedule: { morning: "none", noon: "none", night: "1 tablet" },
      instruction_note: null,
      duration: null,
      confidence: "high",
    },
    {
      name: "Antibac",
      strength: "400mg",
      schedule_raw: "½+0+½",
      schedule: {
        morning: "half tablet",
        noon: "none",
        night: "half tablet",
      },
      instruction_note: null,
      duration: "7 days",
      confidence: "medium",
    },
  ],
  diagnosis: "Demo diagnosis (synthetic)",
  follow_up: "After 2 weeks",
  lab_tests: ["CBC", "FBS"],
  overall_confidence: "high",
  uncertain_spans: ["timing note on Cardioplex", "duration note on Antibac"],
};

export const SAMPLE_EXPLANATIONS = [
  {
    name: "Seclo 20mg",
    text: "নমুনা ব্যাখ্যা: এটি পেটের অ্যাসিড কমানোর ওষুধের উদাহরণ। নমুনা প্রেসক্রিপশনে সকালে খালি পেটে ১টি ক্যাপসুল লেখা আছে। এটি আসল নির্দেশনা নয়।",
  },
  {
    name: "Napa 500mg",
    text: "নমুনা ব্যাখ্যা: এটি জ্বর ও ব্যথার ওষুধের উদাহরণ। নমুনা প্রেসক্রিপশনে দুপুরে ১টি ট্যাবলেট লেখা আছে। এটি আসল নির্দেশনা নয়।",
  },
  {
    name: "Vitacal 500mg",
    text: "নমুনা ব্যাখ্যা: এটি ক্যালসিয়াম সাপ্লিমেন্টের উদাহরণ। নমুনা প্রেসক্রিপশনে সকালে ও রাতে খাবারের পর ১টি করে ট্যাবলেট লেখা আছে। এটি আসল নির্দেশনা নয়।",
  },
  {
    name: "Cardioplex 2.5mg",
    text: "নমুনা ব্যাখ্যা: এটি একটি কাল্পনিক ওষুধের উদাহরণ। নমুনা প্রেসক্রিপশনে রাতে ১টি ট্যাবলেট লেখা আছে। এটি আসল নির্দেশনা নয়।",
  },
  {
    name: "Antibac 400mg",
    text: "নমুনা ব্যাখ্যা: এটি অ্যান্টিবায়োটিক জাতীয় ওষুধের উদাহরণ। নমুনা প্রেসক্রিপশনে সকালে ও রাতে অর্ধেক করে ট্যাবলেট ৭ দিন লেখা আছে। এটি আসল নির্দেশনা নয়।",
  },
];

export const SAMPLE_INTERACTIONS = {
  interactions: [
    {
      drugs: ["Vitacal", "Antibac"],
      severity: "moderate",
      effect:
        "Sample result: calcium can reduce absorption of some antibiotics, so they are usually taken hours apart. This is sample data, not a check of real medicines.",
    },
  ],
  sample: true,
};

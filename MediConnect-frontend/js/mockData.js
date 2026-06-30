// Seed/mock data in localStorage for demo
(function seed(){
  const doctors = JSON.parse(localStorage.getItem('mc_doctors') || 'null') || [
    { id: 'D100', name: 'Dr. Aisha Verma', spec: 'Cardiologist', rating: 4.9 },
    { id: 'D101', name: 'Dr. Rahul Nair', spec: 'Dermatologist', rating: 4.7 },
    { id: 'D102', name: 'Dr. Meera Iyer', spec: 'Pediatrician', rating: 4.8 },
    { id: 'D103', name: 'Dr. Karthik Rao', spec: 'General Physician', rating: 4.6 }
  ];
  const appts = JSON.parse(localStorage.getItem('mc_appts') || 'null') || [];
  const vault = JSON.parse(localStorage.getItem('mc_vault') || 'null') || [];
  const feedback = JSON.parse(localStorage.getItem('mc_feedback') || 'null') || [];
  const avail = JSON.parse(localStorage.getItem('mc_avail') || 'null') || [];
  const points = localStorage.getItem('mc_points') || '40';
  localStorage.setItem('mc_doctors', JSON.stringify(doctors));
  localStorage.setItem('mc_appts', JSON.stringify(appts));
  localStorage.setItem('mc_vault', JSON.stringify(vault));
  localStorage.setItem('mc_feedback', JSON.stringify(feedback));
  localStorage.setItem('mc_avail', JSON.stringify(avail));
  localStorage.setItem('mc_points', points);
})();

// Simple symptom → tips rules
window.MC_TIPS = {
  fever: [
    "Stay hydrated and rest.",
    "Monitor temperature every 4–6 hours.",
    "Seek doctor help if > 3 days."
  ],
  cough: [
    "Warm fluids and steam inhalation may help.",
    "Avoid cold beverages.",
    "Consult a doctor if persistent."
  ],
  headache: [
    "Reduce screen time and rest.",
    "Drink water; dehydration can trigger headaches.",
    "Seek medical help for severe pain."
  ]
};

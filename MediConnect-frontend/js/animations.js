// Initialize AOS
document.addEventListener('DOMContentLoaded', () => {
  if (window.AOS) AOS.init({ once: true, duration: 700, offset: 60 });
});

// Hero counters & floating badges via GSAP
window.addEventListener('load', () => {
  const nums = document.querySelectorAll('.stat-num');
  nums.forEach(n => {
    const target = parseFloat(n.dataset.count || '0');
    const isFloat = String(target).includes('.');
    const duration = 1.6;

    gsap.fromTo(n, { innerText: 0 }, {
      innerText: target,
      duration,
      snap: isFloat ? { innerText: 0.1 } : { innerText: 1 },
      ease: "power1.out",
      onUpdate() {
        n.innerText = isFloat ? Number(n.innerText).toFixed(1) : Math.floor(n.innerText);
      }
    });
  });

  gsap.to('.float-1', { y: -8, repeat: -1, yoyo: true, duration: 2 });
  gsap.to('.float-2', { y: 10, repeat: -1, yoyo: true, duration: 2.2 });
  gsap.to('.float-3', { y: -6, repeat: -1, yoyo: true, duration: 1.8 });
});

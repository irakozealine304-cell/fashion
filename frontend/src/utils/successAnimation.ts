import confetti from 'canvas-confetti';
import Swal, { SweetAlertOptions } from 'sweetalert2';

export const setupGlobalSuccessAnimation = () => {
  const originalFire = Swal.fire.bind(Swal);

  (Swal as any).fire = async function (options: any) {
    if (options && options.icon === 'success') {
      // Trigger a powerful confetti burst (like a win)
      const duration = 2000;
      const end = Date.now() + duration;

      const frame = () => {
        confetti({
          particleCount: 5,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#ea580c', '#d8611b', '#059669', '#10b981', '#f59e0b'],
          zIndex: 99999
        });
        confetti({
          particleCount: 5,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#ea580c', '#d8611b', '#059669', '#10b981', '#f59e0b'],
          zIndex: 99999
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      };
      frame();

      // Ensure success dialogs look super premium
      options.backdrop = options.backdrop || 'rgba(0,0,0,0.6) left top no-repeat';
      options.customClass = {
        ...options.customClass,
        popup: 'rounded-3xl border border-[#ea580c]/20 shadow-2xl overflow-hidden backdrop-blur-xl bg-white/95 scale-100 transition-all ' + (options.customClass?.popup || ''),
        title: 'font-black tracking-tight text-neutral-900 text-2xl ' + (options.customClass?.title || ''),
        htmlContainer: 'font-medium text-neutral-600 ' + (options.customClass?.htmlContainer || ''),
      };
      options.showClass = {
        popup: 'animate-in zoom-in-95 duration-300'
      };
    }

    return originalFire(arguments.length > 0 && typeof arguments[0] === 'string' ? arguments : options);
  };
};

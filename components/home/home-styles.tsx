/**
 * Idle motion for the home page's illustrations, plus the hero's opening.
 * Scoped by class name so no other page is affected; reduced motion turns
 * every one of them off.
 */
const CSS = `
@keyframes home-rise { from { transform: translate3d(0, 105%, 0); } to { transform: none; } }
@keyframes home-fade-in { from { opacity: 0; transform: translate3d(0, 12px, 0); } to { opacity: 1; transform: none; } }
@keyframes home-sway { 0%, 100% { transform: rotate(-1.6deg); } 50% { transform: rotate(1.6deg); } }
@keyframes home-float { 0%, 100% { transform: translate3d(0, -5px, 0) rotate(-1deg); } 50% { transform: translate3d(0, 6px, 0) rotate(1.5deg); } }
@keyframes home-glow { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }

.home-rise { display: block; animation: home-rise 1.1s cubic-bezier(0.16, 1, 0.3, 1) both; }
.home-fade-in { animation: home-fade-in 0.9s cubic-bezier(0.16, 1, 0.3, 1) both; }
.home-sway { transform-origin: 0% 20%; animation: home-sway 7s ease-in-out infinite; }
.home-sway-slow { transform-origin: 50% 100%; animation: home-sway 9s ease-in-out infinite; }
.home-float { animation: home-float 6s ease-in-out infinite; }
.home-glow { animation: home-glow 2.4s ease-in-out infinite; }

@media (prefers-reduced-motion: reduce) {
  .home-rise, .home-fade-in, .home-sway, .home-sway-slow, .home-float, .home-glow { animation: none !important; }
}
`;

export function HomeStyles() {
  return <style dangerouslySetInnerHTML={{ __html: CSS }} />;
}

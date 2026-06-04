import { ArrowRight } from "@phosphor-icons/react";

const CallToAction = () => {
  return (
    <section className="py-20 md:py-28 bg-background">
      <div className="container-narrow">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-hero p-10 md:p-16 text-center shadow-glow">
          <div
            aria-hidden
            className="absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 30%, hsl(var(--primary)/0.5), transparent 40%), radial-gradient(circle at 80% 70%, hsl(var(--indigo)/0.4), transparent 40%)",
            }}
          />
          <div className="relative">
            <h2 className="text-3xl md:text-5xl font-bold text-white tracking-tight">
              Ready to join Bengaluru's <br className="hidden md:block" />
              <span className="text-gradient-purple">tech ecosystem</span>?
            </h2>
            <p className="mt-5 text-base md:text-lg text-white/70 max-w-xl mx-auto">
              12,847 builders, founders, and investors. One application away.
            </p>
            <div className="mt-9 flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href="#"
                className="inline-flex items-center justify-center gap-2 bg-white text-primary-deep font-semibold px-7 h-[52px] rounded-xl shadow-button hover:-translate-y-1 transition-transform"
              >
                Apply Now
                <ArrowRight size={18} />
              </a>
              <a
                href="#features"
                className="inline-flex items-center justify-center gap-2 border border-white/30 text-white font-semibold px-7 h-[52px] rounded-xl hover:bg-white/10 transition-colors"
              >
                Explore Platform
              </a>
            </div>
            <p className="mt-5 text-xs text-white/50">
              Free for individuals · Manual review · Avg approval in 12 hours
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CallToAction;

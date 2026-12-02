import type { ReactNode } from "react";
import { motion } from "motion/react";

export default function PageHero({
  eyebrow,
  title,
  description,
  image,
  children,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  image?: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden" data-testid="page-hero">
      {image ? (
        <>
          <img src={image} alt="" className="absolute inset-0 size-full object-cover animate-ken-burns" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(20,16,13,0.82)_0%,rgba(35,27,22,0.7)_65%,rgba(250,247,242,1)_100%)]" />
        </>
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,#F2EBE0_0%,#FAF7F2_60%)]" />
      )}
      <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-16 sm:px-6 md:pb-20 md:pt-24 lg:px-8">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`eyebrow ${image ? "text-[#DDA15E]" : "text-terracotta"}`}
        >
          {eyebrow}
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06 }}
          className={`mt-3 max-w-3xl text-4xl font-semibold leading-[1.1] sm:text-5xl ${image ? "text-white" : "text-foreground"}`}
          data-testid="page-title"
        >
          {title}
        </motion.h1>
        {description && (
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            className={`mt-4 max-w-2xl text-base leading-relaxed sm:text-lg ${image ? "text-[#E2D9CE]" : "text-muted-foreground"}`}
          >
            {description}
          </motion.p>
        )}
        {children}
      </div>
    </section>
  );
}

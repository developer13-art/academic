import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { BookOpen, ShieldCheck, Users, ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden bg-white dark:bg-black">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-100 via-transparent to-transparent opacity-70 dark:from-blue-900/20" />
        
        <div className="container relative z-10 px-4 md:px-6 mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="font-display text-4xl font-bold tracking-tight sm:text-6xl text-foreground max-w-4xl mx-auto mb-6">
              The Premium Marketplace for <span className="text-primary">Academic Excellence</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
              AcadBridge connects ambitious students with expert project providers.
              Secure transactions, verified quality, and seamless collaboration.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth?mode=register">
                <Button size="lg" className="btn-primary text-lg h-14 px-8 rounded-full">
                  Get Started <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/auth?mode=login">
                <Button size="lg" variant="outline" className="text-lg h-14 px-8 rounded-full border-2 hover:bg-secondary">
                  Log In
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-muted/30">
        <div className="container px-4 mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<BookOpen className="h-10 w-10 text-primary" />}
              title="Verified Projects"
              description="Every project undergoes rigorous review to ensure academic standards and originality."
            />
            <FeatureCard
              icon={<ShieldCheck className="h-10 w-10 text-primary" />}
              title="Secure Exchange"
              description="Funds are held in escrow until you're satisfied with the delivery. Guaranteed safety."
            />
            <FeatureCard
              icon={<Users className="h-10 w-10 text-primary" />}
              title="Expert Community"
              description="Connect with top-tier researchers and developers ready to assist your academic journey."
            />
          </div>
        </div>
      </section>

      {/* Stats/Social Proof (Mock) */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container px-4 mx-auto text-center">
          <div className="grid md:grid-cols-3 gap-8 divide-y md:divide-y-0 md:divide-x divide-primary-foreground/20">
            <div>
              <div className="font-display text-5xl font-bold mb-2">500+</div>
              <div className="text-primary-foreground/80">Projects Completed</div>
            </div>
            <div>
              <div className="font-display text-5xl font-bold mb-2">98%</div>
              <div className="text-primary-foreground/80">Satisfaction Rate</div>
            </div>
            <div>
              <div className="font-display text-5xl font-bold mb-2">24h</div>
              <div className="text-primary-foreground/80">Average Response Time</div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 bg-background border-t">
        <div className="container px-4 mx-auto text-center text-muted-foreground">
          <p>© 2024 AcadBridge. Empowering academic success.</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="bg-background p-8 rounded-2xl shadow-sm border hover:shadow-md transition-shadow">
      <div className="mb-4 inline-flex p-3 rounded-lg bg-primary/5">{icon}</div>
      <h3 className="font-display text-xl font-bold mb-3">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
}

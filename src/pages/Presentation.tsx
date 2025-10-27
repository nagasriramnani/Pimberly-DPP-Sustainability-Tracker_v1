import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { GlowCard } from "@/components/GlowCard";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { 
  Globe, 
  Shield, 
  Recycle, 
  Database, 
  Sparkles, 
  TrendingUp, 
  Users, 
  Building2,
  BarChart3,
  Zap,
  Code,
  Brain,
  CheckCircle,
  ArrowRight,
  Home
} from "lucide-react";

const fadeInUp = {
  initial: { opacity: 0, y: 60 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-100px" },
  transition: { duration: 0.6 }
};

const staggerContainer = {
  initial: {},
  whileInView: { transition: { staggerChildren: 0.1 } },
  viewport: { once: true, margin: "-100px" }
};

export default function Presentation() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto px-6 py-12 max-w-6xl">
        
        {/* Slide 1: Title & Introduction */}
        <motion.section 
          className="min-h-[80vh] flex items-center justify-center mb-32"
          {...fadeInUp}
        >
          <div className="text-center space-y-8">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8 }}
              className="space-y-4"
            >
              <h1 className="text-6xl font-heading font-bold gradient-text">
                AI-Driven Digital Product Passport
              </h1>
              <h2 className="text-3xl font-heading text-muted-foreground">
                for ESPR Compliance
              </h2>
            </motion.div>
            
            <motion.div 
              className="space-y-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.8 }}
            >
              <p className="text-xl text-foreground">
                Pimberly MVP Presentation
              </p>
              <p className="text-lg text-primary font-medium">
                by Naga Sri Ram Kochetti
              </p>
              <p className="text-muted-foreground">
                MSc Big Data & HPC | AI & Data Specialist
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.6 }}
              className="flex gap-4 justify-center pt-8"
            >
              <Sparkles className="h-8 w-8 text-primary animate-pulse" />
              <Database className="h-8 w-8 text-primary animate-pulse" style={{ animationDelay: "0.2s" }} />
              <Brain className="h-8 w-8 text-primary animate-pulse" style={{ animationDelay: "0.4s" }} />
            </motion.div>
          </div>
        </motion.section>

        <div className="h-px bg-gradient-to-r from-transparent via-primary to-transparent mb-32" />

        {/* Slide 2-3: Key Understanding */}
        <motion.section 
          className="mb-32 space-y-12"
          {...fadeInUp}
        >
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-5xl font-heading font-bold gradient-text">
              1. Key Understanding
            </h2>
            <p className="text-xl text-muted-foreground">
              ESPR & Digital Product Passports
            </p>
          </div>

          <motion.div 
            className="grid md:grid-cols-2 gap-6"
            variants={staggerContainer}
            initial="initial"
            whileInView="whileInView"
          >
            <motion.div variants={fadeInUp}>
              <GlowCard className="h-full">
                <div className="space-y-4">
                  <Globe className="h-12 w-12 text-primary" />
                  <h3 className="text-2xl font-heading font-bold">ESPR's Role</h3>
                  <p className="text-muted-foreground">
                    The EU Sustainable Products Regulation (ESPR) mandates transparency and sustainability across product lifecycles, driving circular economy initiatives.
                  </p>
                </div>
              </GlowCard>
            </motion.div>

            <motion.div variants={fadeInUp}>
              <GlowCard className="h-full">
                <div className="space-y-4">
                  <Shield className="h-12 w-12 text-primary" />
                  <h3 className="text-2xl font-heading font-bold">DPP's Purpose</h3>
                  <p className="text-muted-foreground">
                    Digital Product Passports enable digital traceability, interoperability, and compliance metadata standardization across supply chains.
                  </p>
                </div>
              </GlowCard>
            </motion.div>
          </motion.div>

          <motion.div variants={fadeInUp}>
            <GlowCard>
              <h3 className="text-2xl font-heading font-bold mb-6">Core Principles</h3>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="space-y-3">
                  <Database className="h-8 w-8 text-primary" />
                  <h4 className="font-semibold">Data Standardization</h4>
                  <p className="text-sm text-muted-foreground">
                    Product-level data using JSON-LD, GS1, and EPCIS standards
                  </p>
                </div>
                <div className="space-y-3">
                  <Zap className="h-8 w-8 text-primary" />
                  <h4 className="font-semibold">Interoperability</h4>
                  <p className="text-sm text-muted-foreground">
                    API-driven systems enabling seamless data exchange
                  </p>
                </div>
                <div className="space-y-3">
                  <CheckCircle className="h-8 w-8 text-primary" />
                  <h4 className="font-semibold">Compliance Metadata</h4>
                  <p className="text-sm text-muted-foreground">
                    Structured compliance data for regulatory reporting
                  </p>
                </div>
              </div>
            </GlowCard>
          </motion.div>
        </motion.section>

        <div className="h-px bg-gradient-to-r from-transparent via-primary to-transparent mb-32" />

        {/* Slide 4-5: Critical Reflection */}
        <motion.section 
          className="mb-32 space-y-12"
          {...fadeInUp}
        >
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-5xl font-heading font-bold gradient-text">
              2. Critical Reflection
            </h2>
            <p className="text-xl text-muted-foreground">
              Supply Chain Transformation
            </p>
          </div>

          <motion.div 
            className="grid md:grid-cols-3 gap-6"
            variants={staggerContainer}
            initial="initial"
            whileInView="whileInView"
          >
            <motion.div variants={fadeInUp}>
              <GlowCard className="h-full">
                <Building2 className="h-10 w-10 text-primary mb-4" />
                <h3 className="text-xl font-bold mb-3">Manufacturers</h3>
                <p className="text-muted-foreground">
                  Responsible for ensuring data integrity, accurate product information, and compliance documentation from source.
                </p>
              </GlowCard>
            </motion.div>

            <motion.div variants={fadeInUp}>
              <GlowCard className="h-full">
                <Recycle className="h-10 w-10 text-primary mb-4" />
                <h3 className="text-xl font-bold mb-3">Suppliers</h3>
                <p className="text-muted-foreground">
                  Must provide material composition transparency, origin traceability, and sustainability certifications.
                </p>
              </GlowCard>
            </motion.div>

            <motion.div variants={fadeInUp}>
              <GlowCard className="h-full">
                <Users className="h-10 w-10 text-primary mb-4" />
                <h3 className="text-xl font-bold mb-3">Retailers</h3>
                <p className="text-muted-foreground">
                  Enable customer communication, transparency display, and facilitate circular economy initiatives.
                </p>
              </GlowCard>
            </motion.div>
          </motion.div>

          <motion.div variants={fadeInUp}>
            <GlowCard>
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h3 className="text-2xl font-heading font-bold text-destructive">
                    Challenges
                  </h3>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <ArrowRight className="h-5 w-5 text-destructive mt-1 flex-shrink-0" />
                      <span>Interoperability across heterogeneous systems</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <ArrowRight className="h-5 w-5 text-destructive mt-1 flex-shrink-0" />
                      <span>Data governance and privacy regulations</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <ArrowRight className="h-5 w-5 text-destructive mt-1 flex-shrink-0" />
                      <span>Scalability for millions of SKUs</span>
                    </li>
                  </ul>
                </div>
                <div className="space-y-4">
                  <h3 className="text-2xl font-heading font-bold text-success">
                    Opportunities
                  </h3>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-success mt-1 flex-shrink-0" />
                      <span>Build consumer trust through transparency</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-success mt-1 flex-shrink-0" />
                      <span>Analytics-driven sustainability insights</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-success mt-1 flex-shrink-0" />
                      <span>Competitive advantage in green markets</span>
                    </li>
                  </ul>
                </div>
              </div>
            </GlowCard>
          </motion.div>
        </motion.section>

        <div className="h-px bg-gradient-to-r from-transparent via-primary to-transparent mb-32" />

        {/* Slide 6-7: Technical Approach */}
        <motion.section 
          className="mb-32 space-y-12"
          {...fadeInUp}
        >
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-5xl font-heading font-bold gradient-text">
              3. Technical & Implementation
            </h2>
            <p className="text-xl text-muted-foreground">
              System Architecture
            </p>
          </div>

          <motion.div variants={fadeInUp}>
            <GlowCard>
              <div className="space-y-8">
                <div className="text-center">
                  <h3 className="text-2xl font-heading font-bold mb-4">Technology Stack</h3>
                </div>
                
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="space-y-3 text-center">
                    <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                      <Code className="h-8 w-8 text-primary" />
                    </div>
                    <h4 className="font-bold">Frontend</h4>
                    <p className="text-sm text-muted-foreground">React + TypeScript + Tailwind CSS</p>
                  </div>
                  
                  <div className="space-y-3 text-center">
                    <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                      <Database className="h-8 w-8 text-primary" />
                    </div>
                    <h4 className="font-bold">Backend</h4>
                    <p className="text-sm text-muted-foreground">Supabase + PostgreSQL</p>
                  </div>
                  
                  <div className="space-y-3 text-center">
                    <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                      <Brain className="h-8 w-8 text-primary" />
                    </div>
                    <h4 className="font-bold">AI Layer</h4>
                    <p className="text-sm text-muted-foreground">LangChain + OpenAI/Llama3</p>
                  </div>
                  
                  <div className="space-y-3 text-center">
                    <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                      <Zap className="h-8 w-8 text-primary" />
                    </div>
                    <h4 className="font-bold">Services</h4>
                    <p className="text-sm text-muted-foreground">FastAPI Microservices</p>
                  </div>
                </div>

                <div className="pt-6 border-t border-border">
                  <h4 className="font-bold mb-4">Data Pipeline Flow</h4>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <span className="px-4 py-2 bg-primary/10 rounded-lg text-sm font-medium">Product Ingestion</span>
                    <ArrowRight className="h-5 w-5 text-primary" />
                    <span className="px-4 py-2 bg-primary/10 rounded-lg text-sm font-medium">ETL Processing</span>
                    <ArrowRight className="h-5 w-5 text-primary" />
                    <span className="px-4 py-2 bg-primary/10 rounded-lg text-sm font-medium">AI Validation</span>
                    <ArrowRight className="h-5 w-5 text-primary" />
                    <span className="px-4 py-2 bg-primary/10 rounded-lg text-sm font-medium">JSON-LD Export</span>
                    <ArrowRight className="h-5 w-5 text-primary" />
                    <span className="px-4 py-2 bg-primary/10 rounded-lg text-sm font-medium">QR Generation</span>
                  </div>
                </div>

                <div className="pt-6 text-center">
                  <p className="text-muted-foreground">
                    <span className="font-semibold text-primary">Local MVP:</span> Running at http://localhost:8080
                  </p>
                </div>
              </div>
            </GlowCard>
          </motion.div>
        </motion.section>

        <div className="h-px bg-gradient-to-r from-transparent via-primary to-transparent mb-32" />

        {/* Slide 8-9: Demo Overview */}
        <motion.section 
          className="mb-32 space-y-12"
          {...fadeInUp}
        >
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-5xl font-heading font-bold gradient-text">
              4. Live Demo Overview
            </h2>
            <p className="text-xl text-muted-foreground">
              3-Minute Walkthrough
            </p>
          </div>

          <motion.div 
            className="grid md:grid-cols-2 gap-6"
            variants={staggerContainer}
            initial="initial"
            whileInView="whileInView"
          >
            <motion.div variants={fadeInUp}>
              <GlowCard className="h-full">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center font-bold">1</div>
                    <h3 className="text-xl font-bold">Product Ingestion</h3>
                  </div>
                  <p className="text-muted-foreground">
                    View compliance metrics dashboard showing total products, validation status, and sustainability scores.
                  </p>
                </div>
              </GlowCard>
            </motion.div>

            <motion.div variants={fadeInUp}>
              <GlowCard className="h-full">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center font-bold">2</div>
                    <h3 className="text-xl font-bold">AI Validation</h3>
                  </div>
                  <p className="text-muted-foreground">
                    Toggle between Heuristic and LLM validation modes for intelligent compliance checking.
                  </p>
                </div>
              </GlowCard>
            </motion.div>

            <motion.div variants={fadeInUp}>
              <GlowCard className="h-full">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center font-bold">3</div>
                    <h3 className="text-xl font-bold">DPP Export</h3>
                  </div>
                  <p className="text-muted-foreground">
                    Generate standardized JSON-LD exports and QR codes for product passports.
                  </p>
                </div>
              </GlowCard>
            </motion.div>

            <motion.div variants={fadeInUp}>
              <GlowCard className="h-full">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center font-bold">4</div>
                    <h3 className="text-xl font-bold">Viewer Display</h3>
                  </div>
                  <p className="text-muted-foreground">
                    Public-facing transparency page showing product sustainability data and compliance info.
                  </p>
                </div>
              </GlowCard>
            </motion.div>
          </motion.div>

          <motion.div variants={fadeInUp} className="text-center pt-8">
            <Link to="/">
              <Button size="lg" className="gap-2">
                <Sparkles className="h-5 w-5" />
                Launch Demo
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
          </motion.div>
        </motion.section>

        <div className="h-px bg-gradient-to-r from-transparent via-primary to-transparent mb-32" />

        {/* Slide 10: Conclusion */}
        <motion.section 
          className="mb-20 space-y-12"
          {...fadeInUp}
        >
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-5xl font-heading font-bold gradient-text">
              5. Conclusion & Future Vision
            </h2>
          </div>

          <motion.div variants={fadeInUp}>
            <GlowCard className="text-center space-y-8">
              <div className="space-y-6">
                <TrendingUp className="h-16 w-16 text-primary mx-auto" />
                <h3 className="text-3xl font-heading font-bold">
                  DPP as a Data Backbone for Circular Economy
                </h3>
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                  AI + SaaS enable scalable ESPR compliance, transforming how businesses manage product sustainability and transparency.
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-6 pt-8">
                <div className="space-y-3">
                  <BarChart3 className="h-10 w-10 text-primary mx-auto" />
                  <h4 className="font-bold">Supplier APIs</h4>
                  <p className="text-sm text-muted-foreground">
                    Real-time integration with supply chain partners
                  </p>
                </div>
                <div className="space-y-3">
                  <Brain className="h-10 w-10 text-primary mx-auto" />
                  <h4 className="font-bold">Predictive ESG</h4>
                  <p className="text-sm text-muted-foreground">
                    AI-powered sustainability analytics
                  </p>
                </div>
                <div className="space-y-3">
                  <Globe className="h-10 w-10 text-primary mx-auto" />
                  <h4 className="font-bold">Production Deployment</h4>
                  <p className="text-sm text-muted-foreground">
                    Cloud-scale infrastructure for global compliance
                  </p>
                </div>
              </div>

              <div className="pt-8 border-t border-border">
                <p className="text-lg italic text-muted-foreground max-w-2xl mx-auto">
                  "Excited to contribute to Pimberly's mission of transparent, sustainable product data ecosystems."
                </p>
                <p className="text-primary font-semibold mt-4">
                  — Naga Sri Ram Kochetti
                </p>
              </div>

              <div className="pt-8">
                <Link to="/">
                  <Button size="lg" variant="outline" className="gap-2">
                    <Home className="h-5 w-5" />
                    Back to Home
                  </Button>
                </Link>
              </div>
            </GlowCard>
          </motion.div>
        </motion.section>

      </div>
    </div>
  );
}

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Leaf, 
  Brain, 
  BarChart3, 
  Zap, 
  Shield, 
  Users, 
  TrendingUp, 
  Award,
  ArrowRight,
  Check,
  Star,
  Calendar,
  User
} from "lucide-react";
import { Link } from "wouter";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-sm border-b border-green-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <Leaf className="w-8 h-8 text-green-600" />
              <span className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                CannaTwin
              </span>
              <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200">
                v2.0
              </Badge>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <a href="#about" className="text-gray-600 hover:text-green-600 transition-colors">About Us</a>
              <a href="#features" className="text-gray-600 hover:text-green-600 transition-colors">Features</a>
              <a href="#blog" className="text-gray-600 hover:text-green-600 transition-colors">Blog</a>
              <Link href="/login">
                <Button variant="outline" className="border-green-200 text-green-700 hover:bg-green-50">
                  Sign In
                </Button>
              </Link>
              <Link href="/signup">
                <Button className="bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700">
                  Try CannaTwin
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
          <div className="text-center">
            <Badge className="bg-green-100 text-green-800 border-green-200 mb-6">
              Advanced Cannabis Analytics Platform
            </Badge>
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Meet Your
              <span className="block bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                Digital Twin
              </span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
              CannaTwin combines cutting-edge AI, photosynthesis analytics, and comprehensive cultivation management 
              to optimize your grows like never before. From environmental monitoring to harvest predictions, 
              we're your intelligent cultivation partner.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Link href="/signup">
                <Button size="lg" className="bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700">
                  Start Your Free Trial
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="border-green-200 text-green-700 hover:bg-green-50">
                Watch Demo
              </Button>
            </div>

            {/* Feature Icons */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <Brain className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900">AI Assistant</h3>
                <p className="text-sm text-gray-600">Expert cultivation guidance</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <BarChart3 className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900">Analytics</h3>
                <p className="text-sm text-gray-600">Real-time insights</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <Zap className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900">Photosynthesis</h3>
                <p className="text-sm text-gray-600">Optimize light efficiency</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <Shield className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900">Compliance</h3>
                <p className="text-sm text-gray-600">Regulatory tracking</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Background decoration */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-green-200 rounded-full mix-blend-multiply filter blur-xl opacity-20"></div>
          <div className="absolute top-1/2 left-1/3 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-200 rounded-full mix-blend-multiply filter blur-xl opacity-20"></div>
        </div>
      </section>

      {/* About Us Section */}
      <section id="about" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">About CannaTwin</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We're revolutionizing cannabis cultivation through advanced technology, helping growers achieve 
              unprecedented yields and quality while ensuring compliance and sustainability.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Our Mission</h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
                At CannaTwin, we believe every grower deserves access to professional-grade cultivation intelligence. 
                Our platform combines years of cultivation expertise with cutting-edge AI technology to create your 
                digital cultivation twin—a comprehensive system that understands your unique growing environment and 
                provides personalized optimization strategies.
              </p>
              
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <Check className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-gray-900">Data-Driven Decisions</h4>
                    <p className="text-gray-600">Make informed choices based on real environmental data and AI insights</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <Check className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-gray-900">Compliance First</h4>
                    <p className="text-gray-600">Built-in regulatory tracking and reporting for peace of mind</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <Check className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-gray-900">Continuous Innovation</h4>
                    <p className="text-gray-600">Regular updates with the latest cultivation research and techniques</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <Card className="border-green-100">
                <CardContent className="p-6 text-center">
                  <TrendingUp className="w-12 h-12 text-green-600 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">40%</h3>
                  <p className="text-gray-600">Average yield increase</p>
                </CardContent>
              </Card>
              <Card className="border-green-100">
                <CardContent className="p-6 text-center">
                  <Users className="w-12 h-12 text-green-600 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">5,000+</h3>
                  <p className="text-gray-600">Active growers</p>
                </CardContent>
              </Card>
              <Card className="border-green-100">
                <CardContent className="p-6 text-center">
                  <Award className="w-12 h-12 text-green-600 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">99.9%</h3>
                  <p className="text-gray-600">Compliance rate</p>
                </CardContent>
              </Card>
              <Card className="border-green-100">
                <CardContent className="p-6 text-center">
                  <Star className="w-12 h-12 text-green-600 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">4.9</h3>
                  <p className="text-gray-600">User satisfaction</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-green-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">Powerful Features for Modern Growers</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Everything you need to optimize your cultivation operation, from seedling to harvest.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* AI Assistant */}
            <Card className="border-green-100 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <Brain className="w-6 h-6 text-green-600" />
                </div>
                <CardTitle className="text-xl">AI Cultivation Assistant</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Get expert guidance 24/7 with our AI assistant that understands your specific growing conditions 
                  and provides personalized recommendations.
                </p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Strain-specific optimization</li>
                  <li>• Environmental troubleshooting</li>
                  <li>• Harvest timing predictions</li>
                  <li>• Problem diagnosis and solutions</li>
                </ul>
              </CardContent>
            </Card>

            {/* Photosynthesis Analytics */}
            <Card className="border-green-100 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <Zap className="w-6 h-6 text-green-600" />
                </div>
                <CardTitle className="text-xl">Photosynthesis Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Optimize light efficiency with real-time PAR monitoring, DLI calculations, and 
                  Photosynthetic Efficiency Scoring.
                </p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• PAR sensor integration</li>
                  <li>• Daily Light Integral tracking</li>
                  <li>• Energy efficiency metrics</li>
                  <li>• Light schedule optimization</li>
                </ul>
              </CardContent>
            </Card>

            {/* Environmental Monitoring */}
            <Card className="border-green-100 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <BarChart3 className="w-6 h-6 text-green-600" />
                </div>
                <CardTitle className="text-xl">Environmental Intelligence</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Monitor and control your growing environment with precision using advanced sensor 
                  integration and automated alerts.
                </p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Temperature & humidity tracking</li>
                  <li>• VPD optimization</li>
                  <li>• CO₂ monitoring</li>
                  <li>• Automated alert system</li>
                </ul>
              </CardContent>
            </Card>

            {/* Compliance Management */}
            <Card className="border-green-100 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6 text-green-600" />
                </div>
                <CardTitle className="text-xl">Compliance Management</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Stay compliant with automated tracking, reporting, and integration with major 
                  regulatory platforms like Metrc and BioTrack.
                </p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Metrc integration</li>
                  <li>• Automated reporting</li>
                  <li>• Audit trail management</li>
                  <li>• Regulatory updates</li>
                </ul>
              </CardContent>
            </Card>

            {/* Virtual Twin Technology */}
            <Card className="border-green-100 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
                <CardTitle className="text-xl">Virtual Twin Technology</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Create digital twins of your cultivation rooms to simulate growth scenarios 
                  and predict outcomes before implementation.
                </p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Growth simulation</li>
                  <li>• Scenario planning</li>
                  <li>• Yield predictions</li>
                  <li>• Risk assessment</li>
                </ul>
              </CardContent>
            </Card>

            {/* Business Intelligence */}
            <Card className="border-green-100 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                </div>
                <CardTitle className="text-xl">Business Intelligence</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Make data-driven business decisions with comprehensive KPI tracking, 
                  financial analytics, and performance benchmarking.
                </p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Cost per gram analysis</li>
                  <li>• Yield optimization metrics</li>
                  <li>• ROI tracking</li>
                  <li>• Performance benchmarks</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Blog Section */}
      <section id="blog" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">Latest from CannaTwin</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Stay updated with the latest cultivation techniques, industry insights, and platform updates.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="border-green-100 hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center text-sm text-gray-500 mb-3">
                  <Calendar className="w-4 h-4 mr-2" />
                  January 2, 2025
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  Maximizing Photosynthetic Efficiency in Indoor Cannabis
                </h3>
                <p className="text-gray-600 mb-4">
                  Learn how to optimize your lighting setup for maximum photosynthetic efficiency 
                  and discover the latest techniques for DLI optimization.
                </p>
                <div className="flex items-center text-sm text-green-600">
                  <User className="w-4 h-4 mr-2" />
                  Dr. Sarah Chen, Lead Cultivation Scientist
                </div>
              </CardContent>
            </Card>

            <Card className="border-green-100 hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center text-sm text-gray-500 mb-3">
                  <Calendar className="w-4 h-4 mr-2" />
                  December 28, 2024
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  AI-Powered Strain Selection: The Future of Cultivation
                </h3>
                <p className="text-gray-600 mb-4">
                  Discover how artificial intelligence is revolutionizing strain selection 
                  and cultivation planning for commercial growers.
                </p>
                <div className="flex items-center text-sm text-green-600">
                  <User className="w-4 h-4 mr-2" />
                  Marcus Rodriguez, AI Research Director
                </div>
              </CardContent>
            </Card>

            <Card className="border-green-100 hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center text-sm text-gray-500 mb-3">
                  <Calendar className="w-4 h-4 mr-2" />
                  December 20, 2024
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  Compliance Made Simple: Navigating Cannabis Regulations
                </h3>
                <p className="text-gray-600 mb-4">
                  A comprehensive guide to staying compliant with cannabis regulations 
                  using automated tracking and reporting systems.
                </p>
                <div className="flex items-center text-sm text-green-600">
                  <User className="w-4 h-4 mr-2" />
                  Jennifer Walsh, Compliance Expert
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="text-center mt-12">
            <Button variant="outline" className="border-green-200 text-green-700 hover:bg-green-50">
              View All Articles
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-green-600 to-emerald-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to Transform Your Cultivation?
          </h2>
          <p className="text-xl text-green-100 mb-8 max-w-2xl mx-auto">
            Join thousands of growers who trust CannaTwin to optimize their operations. 
            Start your free trial today and experience the future of cannabis cultivation.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup">
              <Button size="lg" className="bg-white text-green-600 hover:bg-gray-100">
                Start Free Trial
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
              Contact Sales
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Leaf className="w-8 h-8 text-green-400" />
                <span className="text-2xl font-bold">CannaTwin</span>
              </div>
              <p className="text-gray-400 mb-4">
                Advanced cannabis cultivation analytics platform powered by AI and cutting-edge technology.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Product</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Integrations</a></li>
                <li><a href="#" className="hover:text-white transition-colors">API</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#about" className="hover:text-white transition-colors">About Us</a></li>
                <li><a href="#blog" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Community</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Status</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 CannaTwin. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
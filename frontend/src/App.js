import React, { useState, useEffect } from 'react';
import './App.css';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Textarea } from './components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Badge } from './components/ui/badge';
import { Calendar, Clock, MapPin, Phone, Mail, Star, CheckCircle, Wrench, Zap, Wind, Hammer, Sparkles, Home, ArrowRight, PhoneCall, MessageCircle, Shield } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || import.meta.env.REACT_APP_BACKEND_URL;

function App() {
  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [bookingData, setBookingData] = useState({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    customer_address: '',
    customer_city: 'الرياض',
    customer_district: '',
    service_id: '',
    service_name: '',
    preferred_date: '',
    preferred_time: '',
    problem_description: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/services`);
      const data = await response.json();
      setServices(data.services);
    } catch (error) {
      console.error('خطأ في جلب الخدمات:', error);
    }
  };

  const handleServiceSelect = (service) => {
    setSelectedService(service);
    setBookingData({
      ...bookingData,
      service_id: service.id,
      service_name: service.name_ar
    });
    setShowBookingForm(true);
  };

  const handleInputChange = (field, value) => {
    setBookingData({
      ...bookingData,
      [field]: value
    });
  };

  const handleSubmitBooking = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const response = await fetch(`${BACKEND_URL}/api/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookingData)
      });
      
      const result = await response.json();
      setMessage(result.message);
      
      // Reset form
      setBookingData({
        customer_name: '',
        customer_phone: '',
        customer_email: '',
        customer_address: '',
        customer_city: 'الرياض',
        customer_district: '',
        service_id: '',
        service_name: '',
        preferred_date: '',
        preferred_time: '',
        problem_description: ''
      });
      setShowBookingForm(false);
      setSelectedService(null);
      
    } catch (error) {
      setMessage('حدث خطأ في إرسال الطلب. يرجى المحاولة مرة أخرى');
    }
    
    setIsLoading(false);
  };

  const getServiceIcon = (category) => {
    switch(category) {
      case 'plumbing': return <Wrench className="h-8 w-8 text-blue-600" />;
      case 'electrical': return <Zap className="h-8 w-8 text-yellow-600" />;
      case 'ac': return <Wind className="h-8 w-8 text-cyan-600" />;
      case 'carpentry': return <Hammer className="h-8 w-8 text-orange-600" />;
      case 'cleaning': return <Sparkles className="h-8 w-8 text-green-600" />;
      default: return <Home className="h-8 w-8 text-gray-600" />;
    }
  };

  const saudiCities = [
    'الرياض', 'جدة', 'مكة المكرمة', 'المدينة المنورة', 'الدمام', 'الخبر', 'الظهران',
    'تبوك', 'بريدة', 'خميس مشيط', 'حائل', 'الجبيل', 'الطائف', 'ينبع', 'أبها'
  ];

  const timeSlots = [
    '8:00 صباحاً', '9:00 صباحاً', '10:00 صباحاً', '11:00 صباحاً',
    '12:00 ظهراً', '1:00 ظهراً', '2:00 ظهراً', '3:00 عصراً',
    '4:00 عصراً', '5:00 عصراً', '6:00 مساءً', '7:00 مساءً'
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50" dir="rtl">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-reverse space-x-3">
              <div className="bg-blue-600 p-3 rounded-xl">
                <Home className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">خدماتي المنزلية</h1>
                <p className="text-sm text-gray-600">الصيانة المنزلية الشاملة في المملكة</p>
              </div>
            </div>
            <div className="flex items-center space-x-reverse space-x-4">
              <div className="flex items-center space-x-reverse space-x-2">
                <PhoneCall className="h-5 w-5 text-green-600" />
                <span className="text-sm font-medium">920003344</span>
              </div>
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                <Shield className="h-3 w-3 ml-1" />
                مرخص وموثوق
              </Badge>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-l from-blue-600 to-blue-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-5xl font-bold mb-6">
              خدمات الصيانة المنزلية الشاملة
            </h2>
            <p className="text-xl text-blue-100 mb-8 max-w-3xl mx-auto">
              نقدم لك أفضل خدمات الصيانة المنزلية في المملكة العربية السعودية بجودة عالية وأسعار منافسة
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button 
                size="lg" 
                className="bg-white text-blue-600 hover:bg-blue-50 px-8 py-3 text-lg font-semibold"
                onClick={() => document.getElementById('services').scrollIntoView({behavior: 'smooth'})}
              >
                احجز خدمتك الآن
                <ArrowRight className="mr-2 h-5 w-5" />
              </Button>
              <div className="flex items-center space-x-reverse space-x-2 text-blue-100">
                <CheckCircle className="h-5 w-5" />
                <span>متاح 24/7</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h3 className="text-4xl font-bold text-gray-900 mb-4">خدماتنا المتميزة</h3>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              نوفر لك مجموعة شاملة من خدمات الصيانة المنزلية بأعلى معايير الجودة
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service) => (
              <Card 
                key={service.id} 
                className="hover:shadow-xl transition-all duration-300 border-0 shadow-md hover:-translate-y-1 bg-white/80 backdrop-blur-sm"
              >
                <CardHeader className="text-center pb-4">
                  <div className="mx-auto mb-4 p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl w-20 h-20 flex items-center justify-center">
                    {getServiceIcon(service.category)}
                  </div>
                  <CardTitle className="text-2xl font-bold text-gray-900">{service.name_ar}</CardTitle>
                  <CardDescription className="text-gray-600 text-base">{service.description_ar}</CardDescription>
                  <div className="mt-3">
                    <Badge variant="secondary" className="bg-blue-50 text-blue-700 px-4 py-1">
                      {service.price_range}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 mb-6">
                    {service.features_ar.map((feature, index) => (
                      <div key={index} className="flex items-center space-x-reverse space-x-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-sm text-gray-700">{feature}</span>
                      </div>
                    ))}
                  </div>
                  <Button 
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-lg font-semibold"
                    onClick={() => handleServiceSelect(service)}
                  >
                    احجز الآن
                    <Calendar className="mr-2 h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h3 className="text-4xl font-bold text-gray-900 mb-4">لماذا تختارنا؟</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-blue-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Shield className="h-8 w-8 text-blue-600" />
              </div>
              <h4 className="text-xl font-bold mb-3">مضمون وموثوق</h4>
              <p className="text-gray-600">فريق معتمد ومدرب على أعلى المستويات</p>
            </div>
            <div className="text-center">
              <div className="bg-green-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Clock className="h-8 w-8 text-green-600" />
              </div>
              <h4 className="text-xl font-bold mb-3">سرعة في الاستجابة</h4>
              <p className="text-gray-600">خدمة سريعة ومواعيد مرنة تناسب جدولك</p>
            </div>
            <div className="text-center">
              <div className="bg-yellow-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Star className="h-8 w-8 text-yellow-600" />
              </div>
              <h4 className="text-xl font-bold mb-3">جودة عالية</h4>
              <p className="text-gray-600">استخدام أفضل المواد والأدوات الحديثة</p>
            </div>
          </div>
        </div>
      </section>

      {/* Booking Form Modal */}
      {showBookingForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-gray-900">احجز خدمة: {selectedService?.name_ar}</h3>
                <Button 
                  variant="ghost" 
                  onClick={() => {setShowBookingForm(false); setSelectedService(null);}}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </Button>
              </div>

              <form onSubmit={handleSubmitBooking} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">الاسم الكامل *</Label>
                    <Input
                      id="name"
                      value={bookingData.customer_name}
                      onChange={(e) => handleInputChange('customer_name', e.target.value)}
                      required
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">رقم الجوال *</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={bookingData.customer_phone}
                      onChange={(e) => handleInputChange('customer_phone', e.target.value)}
                      required
                      className="mt-1"
                      placeholder="05xxxxxxxx"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="email">البريد الإلكتروني</Label>
                  <Input
                    id="email"
                    type="email"
                    value={bookingData.customer_email}
                    onChange={(e) => handleInputChange('customer_email', e.target.value)}
                    className="mt-1"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="city">المدينة *</Label>
                    <Select
                      value={bookingData.customer_city}
                      onValueChange={(value) => handleInputChange('customer_city', value)}
                      required
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {saudiCities.map(city => (
                          <SelectItem key={city} value={city}>{city}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="district">الحي *</Label>
                    <Input
                      id="district"
                      value={bookingData.customer_district}
                      onChange={(e) => handleInputChange('customer_district', e.target.value)}
                      required
                      className="mt-1"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="address">العنوان التفصيلي *</Label>
                  <Textarea
                    id="address"
                    value={bookingData.customer_address}
                    onChange={(e) => handleInputChange('customer_address', e.target.value)}
                    required
                    className="mt-1"
                    rows={2}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="date">التاريخ المفضل *</Label>
                    <Input
                      id="date"
                      type="date"
                      value={bookingData.preferred_date}
                      onChange={(e) => handleInputChange('preferred_date', e.target.value)}
                      required
                      className="mt-1"
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  <div>
                    <Label htmlFor="time">الوقت المفضل *</Label>
                    <Select
                      value={bookingData.preferred_time}
                      onValueChange={(value) => handleInputChange('preferred_time', value)}
                      required
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="اختر الوقت" />
                      </SelectTrigger>
                      <SelectContent>
                        {timeSlots.map(time => (
                          <SelectItem key={time} value={time}>{time}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="problem">وصف المشكلة أو الخدمة المطلوبة *</Label>
                  <Textarea
                    id="problem"
                    value={bookingData.problem_description}
                    onChange={(e) => handleInputChange('problem_description', e.target.value)}
                    required
                    className="mt-1"
                    rows={4}
                    placeholder="يرجى وصف المشكلة بالتفصيل أو نوع الخدمة المطلوبة..."
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <Button 
                    type="submit" 
                    disabled={isLoading}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 py-3 text-lg font-semibold"
                  >
                    {isLoading ? 'جاري الإرسال...' : 'تأكيد الحجز'}
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline"
                    onClick={() => {setShowBookingForm(false); setSelectedService(null);}}
                    className="px-6 py-3"
                  >
                    إلغاء
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Success Message */}
      {message && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">تم بنجاح!</h3>
            <p className="text-gray-600 mb-6">{message}</p>
            <Button 
              onClick={() => setMessage('')}
              className="bg-blue-600 hover:bg-blue-700"
            >
              موافق
            </Button>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center space-x-reverse space-x-3 mb-4">
                <div className="bg-blue-600 p-2 rounded-lg">
                  <Home className="h-6 w-6 text-white" />
                </div>
                <h4 className="text-xl font-bold">خدماتي المنزلية</h4>
              </div>
              <p className="text-gray-400 text-sm">
                الشركة الرائدة في مجال الصيانة المنزلية في المملكة العربية السعودية
              </p>
            </div>
            <div>
              <h4 className="text-lg font-bold mb-4">تواصل معنا</h4>
              <div className="space-y-2 text-sm text-gray-400">
                <div className="flex items-center space-x-reverse space-x-2">
                  <Phone className="h-4 w-4" />
                  <span>920003344</span>
                </div>
                <div className="flex items-center space-x-reverse space-x-2">
                  <Mail className="h-4 w-4" />
                  <span>info@khadamati.sa</span>
                </div>
                <div className="flex items-center space-x-reverse space-x-2">
                  <MapPin className="h-4 w-4" />
                  <span>الرياض، المملكة العربية السعودية</span>
                </div>
              </div>
            </div>
            <div>
              <h4 className="text-lg font-bold mb-4">ساعات العمل</h4>
              <div className="text-sm text-gray-400 space-y-1">
                <p>السبت - الخميس: 8:00 ص - 10:00 م</p>
                <p>الجمعة: 2:00 ظ - 10:00 م</p>
                <p className="text-green-400 font-medium">متاح للطوارئ 24/7</p>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>© 2024 خدماتي المنزلية. جميع الحقوق محفوظة.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { ShieldCheck, Wrench, Package, Search } from 'lucide-react';
import { Link } from 'react-router-dom';

export function PublicHome() {
  return (
    <div className="space-y-12 pb-12">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-magnavolt-navy to-slate-800 text-white py-16 px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-4xl mx-auto space-y-6">
          <Badge className="bg-magnavolt-accent text-white uppercase tracking-widest text-[11px] px-3 py-1">
            UAE Commercial Technical Services
          </Badge>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-tight">
            Commercial & Industrial Laundry Machinery Technical Support
          </h1>
          <p className="text-lg text-slate-300 max-w-2xl mx-auto">
            Expert technician repairs, scheduled preventive maintenance SLAs, and certified OEM spare parts for
            Electrolux, Girbau, Primus, and Jensen machinery.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <Link to="/book">
              <Button size="lg" className="bg-magnavolt-accent hover:bg-amber-600">
                <Wrench className="mr-2 h-5 w-5" /> Book Service Inspection
              </Button>
            </Link>
            <Link to="/parts">
              <Button size="lg" variant="outline" className="border-slate-500 text-white hover:bg-slate-700">
                <Package className="mr-2 h-5 w-5" /> Browse Spare Parts Catalog
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-center text-slate-900 mb-8">Our Specialist Engineering Services</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <Wrench className="h-8 w-8 text-magnavolt-accent mb-2" />
              <CardTitle>On-Site Technician Repair</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-600">
              Rapid response repair for commercial washers, tumble dryers, flatwork ironers, and folding machines.
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Package className="h-8 w-8 text-magnavolt-accent mb-2" />
              <CardTitle>OEM Spare Parts Supply</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-600">
              Genuine door gaskets, solenoid valves, drive belts, heating elements, and VFD inverter boards in UAE stock.
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <ShieldCheck className="h-8 w-8 text-magnavolt-accent mb-2" />
              <CardTitle>Preventive Maintenance SLAs</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-600">
              Scheduled monthly & quarterly maintenance contracts for hotel laundries and commercial laundromats.
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}

export function PublicParts() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Commercial Spare Parts Catalog</h1>
        <p className="text-sm text-slate-500">Genuine OEM laundry machinery spare parts stock in UAE</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Public Spare Parts Search</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-600">
          Browse genuine OEM spare parts catalog for commercial laundry machinery. Contact our sales department to place instant orders.
        </CardContent>
      </Card>
    </div>
  );
}

export function PublicTrack() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-slate-900">Service Request Ticket Tracker</h1>
        <p className="text-sm text-slate-500">Track real-time inspection & repair progress using your reference code</p>
      </div>
      <Card className="p-6">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="e.g. SR-2026-0002"
            className="flex-1 px-4 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
          <Button className="bg-magnavolt-navy hover:bg-slate-800">
            <Search className="mr-2 h-4 w-4" /> Track Status
          </Button>
        </div>
      </Card>
    </div>
  );
}

export function PublicBook() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Book Service Inspection</h1>
        <p className="text-sm text-slate-500">Submit a commercial machinery service inquiry to our engineering team</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Commercial Inspection Booking Form</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-600">
          Submit your machinery service requirements and site location details for prompt technician dispatch across the UAE.
        </CardContent>
      </Card>
    </div>
  );
}

export function PublicContact() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Contact MAGNAVOLT TECHNICAL SERVICES</h1>
        <p className="text-sm text-slate-500">Commercial Operations Branches in Dubai & Abu Dhabi, UAE</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Dubai Operations Branch</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-slate-600">
            <p><strong>Address:</strong> Riyadh Street, Oud Metha, Dubai, UAE</p>
            <p><strong>Phone:</strong> +971 4 888 9900</p>
            <p><strong>Email:</strong> support@magnavolt.ae</p>
            <p><strong>TRN Tax Number:</strong> 100293847500003</p>
            <p><strong>Trade License:</strong> CN-1092834</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Abu Dhabi Branch</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-slate-600">
            <p><strong>Address:</strong> Musaffah Industrial Area, Abu Dhabi, UAE</p>
            <p><strong>Phone:</strong> +971 2 555 1122</p>
            <p><strong>Email:</strong> abudhabi@magnavolt.ae</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${className}`}>
      {children}
    </span>
  );
}

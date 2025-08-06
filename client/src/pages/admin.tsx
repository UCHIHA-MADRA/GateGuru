import AdminPanel from "../components/admin-panel";

export default function Admin() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-xl font-bold text-gray-900">Admin Panel - Question Import</h1>
          </div>
        </div>
      </div>
      
      <div className="py-8">
        <AdminPanel />
      </div>
    </div>
  );
}
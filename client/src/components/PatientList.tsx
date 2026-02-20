import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import { Button } from './ui/Button';
import { useNavigate } from 'react-router-dom';
import { Phone, Mail, MessageSquare, Trash2, Calendar } from 'lucide-react';

interface Patient {
  id: string;
  name: string;
  email: string;
  phone: string;
  dob: string;
  medicalNotes: string;
}

export default function PatientList() {
  const [page, setPage] = useState(1);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Fetch Patients
  const { data, isLoading, isError } = useQuery({
    queryKey: ['patients', page],
    queryFn: async () => {
      const res = await api.get(`/patients?page=${page}&limit=6`); // Limit 6 for grid layout
      return res.data;
    },
  });

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/patients/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patients'] });
    },
  });

  if (isLoading) return (
    <div className="flex h-64 items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
    </div>
  );

  if (isError) return <div className="p-8 text-center text-red-500 bg-red-50 rounded-lg">Error loading data.</div>;

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Patient Records</h2>
          <p className="text-sm text-gray-500">Manage your clinic's patient database</p>
        </div>
        <Button onClick={() => navigate('/dashboard/new')} className="shadow-lg shadow-blue-500/30 transition-transform hover:scale-105">
          + Add New Patient
        </Button>
      </div>

      {/* Grid Layout for Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data?.data?.patients.map((patient: Patient) => (
          <div key={patient.id} className="group bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 relative overflow-hidden">
            {/* Decorative Top Border */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-cyan-400"></div>

            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg">
                  {patient.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-gray-800">{patient.name}</h3>
                  <div className="flex items-center gap-1 text-xs text-gray-400">
                    <Calendar size={12} />
                    <span>{new Date(patient.dob).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-3 text-sm text-gray-600 bg-gray-50 p-2 rounded-lg">
                <Mail size={16} className="text-blue-500" />
                <span className="truncate">{patient.email}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-600 bg-gray-50 p-2 rounded-lg">
                <Phone size={16} className="text-green-500" />
                <span>{patient.phone}</span>
              </div>
              <div className="text-xs text-gray-500 italic border-l-2 border-gray-200 pl-3 py-1">
                "{patient.medicalNotes ? patient.medicalNotes.slice(0, 50) + '...' : 'No notes available'}"
              </div>
            </div>

            <div className="flex gap-2 pt-4 border-t border-gray-50">
              <button 
                onClick={() => navigate(`/dashboard/chat/${patient.id}`)}
                className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white text-sm font-medium py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                <MessageSquare size={16} /> Chat AI
              </button>
              <button 
                onClick={() => { if(confirm('Delete patient?')) deleteMutation.mutate(patient.id); }}
                className="flex items-center justify-center w-10 h-10 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <Button variant="secondary" disabled={page === 1} onClick={() => setPage(p => p - 1)}>
          Previous
        </Button>
        <span className="text-sm font-medium text-gray-600 bg-gray-100 px-3 py-1 rounded-md">
          Page {page}
        </span>
        <Button variant="secondary" disabled={data?.data?.patients.length < 6} onClick={() => setPage(p => p + 1)}>
          Next
        </Button>
      </div>
    </div>
  );
}
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Save, X, User, Mail, Phone, Calendar, FileText } from 'lucide-react';
import api from '../api/axios';

// --- Helper Component for Inputs ---
interface InputFieldProps {
  label: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  required?: boolean;
  placeholder?: string;
  icon?: React.ElementType;
  isTextArea?: boolean;
}

const InputField = ({ 
  label, 
  type = "text", 
  value, 
  onChange, 
  required = false, 
  placeholder, 
  icon: Icon,
  isTextArea = false 
}: InputFieldProps) => (
  <div className="flex flex-col gap-2">
    <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
      {Icon && <Icon size={16} className="text-blue-500" />}
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    {isTextArea ? (
      <textarea
        className="w-full border border-slate-200 bg-slate-50 rounded-lg px-4 py-3 text-sm h-32 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none shadow-sm"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
      />
    ) : (
      <input
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        className="w-full border border-slate-200 bg-slate-50 rounded-lg px-4 py-2.5 text-sm focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all shadow-sm"
      />
    )}
  </div>
);

// --- Main Component ---
export default function AddPatient() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    name: '', 
    email: '', 
    phone: '', 
    dob: '', 
    medicalNotes: ''
  });

  const mutation = useMutation({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mutationFn: (newPatient: any) => api.post('/patients', newPatient),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      navigate('/dashboard'); // Go back to list on success
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (error: any) => {
      alert("Failed to save patient: " + (error.response?.data?.message || error.message));
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Convert Date to ISO string for the backend
    const payload = { 
      ...formData, 
      dob: new Date(formData.dob).toISOString() 
    };
    mutation.mutate(payload);
  };

  return (
    <div className="flex justify-center items-start pt-6 min-h-[80vh]">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden animation-fade-in-up">
        
        {/* Header */}
        <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Register New Patient</h2>
            <p className="text-sm text-slate-500">Enter patient details to create a new record.</p>
          </div>
          <button 
            onClick={() => navigate('/dashboard')} 
            className="p-2 rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          
          <InputField 
            label="Full Name" 
            icon={User}
            placeholder="e.g. John Doe"
            value={formData.name} 
            onChange={(e) => setFormData({...formData, name: e.target.value})} 
            required 
          />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <InputField 
              label="Email Address" 
              type="email" 
              icon={Mail}
              placeholder="john@example.com"
              value={formData.email} 
              onChange={(e) => setFormData({...formData, email: e.target.value})} 
              required 
            />
            <InputField 
              label="Phone Number" 
              type="tel" 
              icon={Phone}
              placeholder="(555) 123-4567"
              value={formData.phone} 
              onChange={(e) => setFormData({...formData, phone: e.target.value})} 
              required 
            />
          </div>

          <InputField 
            label="Date of Birth" 
            type="date" 
            icon={Calendar}
            value={formData.dob} 
            onChange={(e) => setFormData({...formData, dob: e.target.value})} 
            required 
          />
          
          <InputField 
            label="Medical Notes / History" 
            isTextArea
            icon={FileText}
            placeholder="E.g., Allergic to penicillin, history of cavities, anxiety about needles..."
            value={formData.medicalNotes} 
            onChange={(e) => setFormData({...formData, medicalNotes: e.target.value})} 
          />

          {/* Footer / Buttons */}
          <div className="pt-6 border-t border-slate-50 flex items-center justify-end gap-3">
            <button 
              type="button" 
              onClick={() => navigate('/dashboard')} 
              className="px-5 py-2.5 rounded-lg text-slate-600 font-medium hover:bg-slate-100 transition-colors border border-transparent hover:border-slate-200"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={mutation.isPending}
              className="px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium shadow-lg shadow-blue-500/30 hover:bg-blue-700 hover:-translate-y-0.5 transition-all flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {mutation.isPending ? (
                <>Saving...</>
              ) : (
                <>
                  <Save size={18} /> Save Patient Record
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
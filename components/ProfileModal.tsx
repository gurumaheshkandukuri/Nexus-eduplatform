import React, { useState } from 'react';
import { useApp } from '../store';
import { X, Save, User as UserIcon } from 'lucide-react';

const ProfileModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { currentUser, updateUserName } = useApp();
  const [name, setName] = useState(currentUser?.name || '');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      await updateUserName(name.trim());
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-indigo-950/60 backdrop-blur-md flex items-center justify-center z-[200] p-6 animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-md rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-slate-100">
        <div className="p-8 bg-slate-50/50 border-b border-slate-100 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-100 text-indigo-600 rounded-2xl">
              <UserIcon size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-indigo-950 tracking-tight">My Profile</h2>
              <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Update your details</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <X size={20} className="text-slate-500" />
          </button>
        </div>
        <form onSubmit={handleSave}>
          <div className="p-10 space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-indigo-900 uppercase tracking-widest ml-1">Display Name</label>
              <input 
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-8 py-5 rounded-[1.5rem] bg-slate-50 border-2 border-transparent focus:bg-white focus:border-indigo-600 outline-none font-bold text-slate-900 transition-all shadow-inner"
                placeholder="Enter your full name"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
              <input 
                type="email"
                readOnly
                value={currentUser?.email || ''}
                className="w-full px-8 py-5 rounded-[1.5rem] bg-slate-100 border-2 border-transparent text-slate-400 font-bold outline-none cursor-not-allowed italic"
              />
            </div>
          </div>
          <div className="px-10 py-8 bg-slate-50 border-t border-slate-100 flex justify-end">
            <button 
              type="submit"
              className="px-10 py-5 bg-indigo-600 text-white font-black text-xs uppercase tracking-widest rounded-2xl hover:bg-indigo-700 transition-all active:scale-95 shadow-lg shadow-indigo-500/20 flex items-center gap-2"
            >
              <Save size={16} />
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfileModal;

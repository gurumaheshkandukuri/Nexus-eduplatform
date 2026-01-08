      import React, { useState } from 'react';
import { useApp } from '../../store';
import { GraduationCap, Home, Calendar, ChevronRight, MapPin, Clock, Users, Link as LinkIcon, ExternalLink, Bell, BellRing } from 'lucide-react';

const StudentAnnouncements: React.FC = () => {
  const { currentUser, courses, hostelAnnouncements, events, addEnrollment, notify, announcementTab, setAnnouncementTab, toggleReminder } = useApp();
  const [hostelType, setHostelType] = useState<'Girls' | 'Boys'>('Girls');

  const handleInterested = (eventId: string, eventName: string) => {
    if (!currentUser) return;
    addEnrollment({ studentName: currentUser.name, studentEmail: currentUser.email, itemId: eventId, type: 'Event', itemName: eventName });
    notify(`Interest Logged: You\'ve been marked as attending ${eventName}.`, 'success');
  };

  return (
    <div className="p-6 md:p-10 min-h-full">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-black text-indigo-950 tracking-tight">Announcements</h1>
        <div className="hidden md:flex p-1 bg-slate-100 rounded-full font-bold text-xs text-slate-500 uppercase tracking-widest">
          <button 
            onClick={() => setAnnouncementTab('Courses')}
            className={`px-6 py-2 rounded-full transition-all ${announcementTab === 'Courses' ? 'bg-white shadow text-indigo-600' : ''}`}>
            Courses
          </button>
          <button 
            onClick={() => setAnnouncementTab('Hostels')}
            className={`px-6 py-2 rounded-full transition-all ${announcementTab === 'Hostels' ? 'bg-white shadow text-indigo-600' : ''}`}>
            Hostels
          </button>
          <button 
            onClick={() => setAnnouncementTab('Events')}
            className={`px-6 py-2 rounded-full transition-all ${announcementTab === 'Events' ? 'bg-white shadow text-indigo-600' : ''}`}>
            Events
          </button>
        </div>
      </div>

      {/* Mobile Tab Selector */}
      <div className="md:hidden flex gap-2 mb-6 overflow-x-auto pb-2">
        <button onClick={() => setAnnouncementTab('Courses')} className={`px-4 py-2 text-sm rounded-lg font-bold whitespace-nowrap ${announcementTab === 'Courses' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600'}`}>Courses</button>
        <button onClick={() => setAnnouncementTab('Hostels')} className={`px-4 py-2 text-sm rounded-lg font-bold whitespace-nowrap ${announcementTab === 'Hostels' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600'}`}>Hostels</button>
        <button onClick={() => setAnnouncementTab('Events')} className={`px-4 py-2 text-sm rounded-lg font-bold whitespace-nowrap ${announcementTab === 'Events' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600'}`}>Events</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {announcementTab === 'Courses' && courses.map(course => (
          <div key={course.id} className="bg-white rounded-3xl p-6 border-2 border-transparent hover:border-indigo-500 transition-all group shadow-sm flex flex-col">
            <div className="flex-1">
              <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mb-4">
                <GraduationCap size={24} />
              </div>
              <h3 className="font-black text-xl text-indigo-950 mb-2">{course.name}</h3>
              <p className="text-slate-500 text-sm mb-4 h-20 overflow-hidden">{course.description}</p>
              <div className="text-xs font-bold text-slate-400 space-y-2 mb-4">
                <p>Fee: <span className="text-indigo-950">{course.cost}</span></p>
                <p>Deadline: <span className="text-rose-500">{course.deadline}</span></p>
              </div>
            </div>
            <div className="flex items-center gap-2">
                <button 
                  onClick={() => addEnrollment({ studentName: currentUser!.name, studentEmail: currentUser!.email, itemName: course.name, itemId: course.id, type: 'Course' })}
                  className="flex-1 py-3 px-4 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition-all flex items-center justify-center gap-2">
                  Enroll Now <ChevronRight size={16} />
                </button>
                <button 
                  onClick={() => toggleReminder(course.id)}
                  className={`w-12 h-12 flex items-center justify-center rounded-xl transition-colors ${currentUser?.reminders?.includes(course.id) ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
                  {currentUser?.reminders?.includes(course.id) ? <BellRing size={20} /> : <Bell size={20} />}
                </button>
            </div>
          </div>
        ))}

        {announcementTab === 'Hostels' && (
            <div className="md:col-span-2 lg:col-span-3">
                <div className="flex gap-2 mb-4 p-1 bg-slate-100 rounded-full w-fit">
                    <button onClick={() => setHostelType('Girls')} className={`px-4 py-1.5 rounded-full text-xs font-bold ${hostelType === 'Girls' ? 'bg-white shadow text-indigo-600' : 'text-slate-500'}`}>Girls\' Hostels</button>
                    <button onClick={() => setHostelType('Boys')} className={`px-4 py-1.5 rounded-full text-xs font-bold ${hostelType === 'Boys' ? 'bg-white shadow text-indigo-600' : 'text-slate-500'}`}>Boys\' Hostels</button>
                </div>
                <div className="space-y-4">
                    {hostelAnnouncements.filter(a => a.type === hostelType).map(ann => (
                        <div key={ann.id} className="bg-white rounded-2xl p-4 flex items-center gap-4 border-2 border-slate-50">
                            <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                                <Home size={20} className="text-slate-500" />
                            </div>
                            <div>
                                <p className="font-bold text-slate-700 text-sm">{ann.content}</p>
                                <p className="text-xs text-slate-400 font-bold">{ann.date}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        )}

        {announcementTab === 'Events' && events.map(event => (
          <div key={event.id} className="bg-white rounded-3xl p-6 border-2 border-transparent hover:border-teal-400 transition-all group shadow-sm flex flex-col">
            <div className="flex-1">
              <div className="w-12 h-12 bg-teal-50 text-teal-600 rounded-xl flex items-center justify-center mb-4">
                <Calendar size={24} />
              </div>
              <h3 className="font-black text-xl text-indigo-950 mb-2">{event.name}</h3>
              <div className="text-xs font-bold text-slate-400 space-y-2 mb-4">
                <p className="flex items-center gap-2"><MapPin size={12} /> {event.venue}</p>
                <p className="flex items-center gap-2"><Clock size={12} /> {event.time}</p>
                <p className="flex items-center gap-2"><Users size={12} /> Capacity: {event.capacity}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => handleInterested(event.id, event.name)} className="flex-1 py-3 px-4 bg-teal-500 text-white rounded-xl font-bold text-sm hover:bg-teal-600 transition-all flex items-center justify-center gap-2">
                I\'m Interested
              </button>
              <a href="#" target="_blank" rel="noreferrer" className="w-12 h-12 flex items-center justify-center rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors">
                <ExternalLink size={20} />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StudentAnnouncements;

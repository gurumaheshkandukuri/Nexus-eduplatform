
import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User, Course, Event, HostelAnnouncement, ClassroomTopic, StudentFeedback, StatusType, Meeting, AnonymousQuestion, PlatformNotification, UserRole, Enrollment, OfficeHourSlot
} from './types';
import { auth, db } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, query, where, getDocs, addDoc, serverTimestamp, doc, getDoc } from 'firebase/firestore';

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
  targetRole?: UserRole;
}

interface AppContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  updateCurrentUser: (updates: Partial<User>) => void;
  currentRoute: string;
  setCurrentRoute: (route: string) => void;
  isCalendarOpen: boolean;
  setIsCalendarOpen: (open: boolean) => void;
  announcementTab: 'Courses' | 'Hostels' | 'Events';
  setAnnouncementTab: (tab: 'Courses' | 'Hostels' | 'Events') => void;
  courses: Course[];
  addCourse: (course: Course) => void;
  events: Event[];
  addEvent: (event: Event) => void;
  enrollments: Enrollment[];
  addEnrollment: (enrollment: Omit<Enrollment, 'id' | 'timestamp'>) => void;
  hostelAnnouncements: HostelAnnouncement[];
  addHostelAnnouncement: (ann: HostelAnnouncement) => void;
  topics: ClassroomTopic[];
  updateTopic: (topic: ClassroomTopic) => void;
  feedbacks: StudentFeedback[];
  submitFeedback: (fb: Omit<StudentFeedback, 'studentId' | 'timestamp' | 'id'>) => Promise<void>;
  questions: AnonymousQuestion[];
  addQuestion: (q: AnonymousQuestion) => void;
  toggleQuestionPriority: (id: string) => void;
  meetings: Meeting[];
  addMeeting: (meeting: Meeting) => void;
  officeHourSlots: OfficeHourSlot[];
  approveOfficeHour: (id: string) => void;
  notifications: PlatformNotification[];
  addNotification: (notif: Omit<PlatformNotification, 'id' | 'timestamp' | 'read'>) => void;
  markNotificationsRead: () => void;
  toasts: Toast[];
  notify: (message: string, type?: 'success' | 'info' | 'error', targetRole?: UserRole) => void;
  removeToast: (id: string) => void;
  logout: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentRoute, setCurrentRoute] = useState('Home');
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [announcementTab, setAnnouncementTab] = useState<'Courses' | 'Hostels' | 'Events'>('Courses');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [notifications, setNotifications] = useState<PlatformNotification[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [hostelAnnouncements, setHostelAnnouncements] = useState<HostelAnnouncement[]>([]);
  const [topics, setTopics] = useState<ClassroomTopic[]>([]);
  const [feedbacks, setFeedbacks] = useState<StudentFeedback[]>([]);
  const [questions, setQuestions] = useState<AnonymousQuestion[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [officeHourSlots, setOfficeHourSlots] = useState<OfficeHourSlot[]>([]);

  const fetchStudentFeedbacks = async (userId: string) => {
    try {
      const q = query(collection(db, "feedback"), where("studentId", "==", userId));
      const querySnapshot = await getDocs(q);
      const userFeedbacks = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as StudentFeedback));
      setFeedbacks(userFeedbacks);
    } catch (error) {
      console.error("Error fetching student feedbacks:", error);
      notify('Failed to load your feedback.', 'error');
    }
  };

  const fetchAllFeedbacks = async () => {
    try {
      const feedbackCollectionRef = collection(db, "feedback");
      const querySnapshot = await getDocs(feedbackCollectionRef);
      const allFeedbacks = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as StudentFeedback));
      setFeedbacks(allFeedbacks);
    } catch (error) {
      console.error("Error fetching all feedbacks:", error);
      notify('Failed to load student feedback.', 'error');
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userDocRef = doc(db, "users", user.uid);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
          const userData = userDoc.data();
          const normalizedUser: User = {
            id: user.uid,
            name: userData.name || user.displayName || 'Anonymous',
            email: userData.email || user.email || 'anonymous@example.com',
            role: userData.role || UserRole.STUDENT,
            profilePicture: userData.profilePicture || user.photoURL
          };
          setCurrentUser(normalizedUser);

          if (normalizedUser.role === UserRole.EDUCATOR) {
            fetchAllFeedbacks();
          } else if (normalizedUser.role === UserRole.STUDENT) {
            fetchStudentFeedbacks(user.uid);
          }
        } else {
          setCurrentUser(null);
        }
      } else {
        setCurrentUser(null);
        setFeedbacks([]);
        setEnrollments([]);
        setNotifications([]);
      }
    });

    return () => unsubscribe();
  }, []);

  const logout = () => {
    auth.signOut();
  };

  const notify = (message: string, type: 'success' | 'info' | 'error' = 'success', targetRole?: UserRole) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, message, type, targetRole }]);
    setTimeout(() => removeToast(id), 5000);
  };

  const removeToast = (id: string) => setToasts(prev => prev.filter(t => t.id !== id));

  const addNotification = (notif: Omit<PlatformNotification, 'id' | 'timestamp' | 'read'>) => {
    const newNotification = {
      ...notif,
      id: Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toISOString(),
      read: false
    };
    setNotifications(prev => [newNotification, ...prev]);
  };

  const markNotificationsRead = () => setNotifications(prev => prev.map(n => ({ ...n, read: true })));

  const updateCurrentUser = (updates: Partial<User>) => setCurrentUser(prev => prev ? { ...prev, ...updates } : null);

  const addCourse = (course: Course) => {
    setCourses(prev => [course, ...prev]);
    addNotification({ title: 'New Course', message: `Catalog updated: ${course.name}`, type: 'success', targetRole: UserRole.STUDENT });
  };

  const addEvent = (event: Event) => {
    setEvents(prev => [event, ...prev]);
    addNotification({ title: 'New Campus Event', message: `${event.name} on ${event.date}`, type: 'info', targetRole: UserRole.STUDENT });
  };

  const addEnrollment = (e: Omit<Enrollment, 'id' | 'timestamp'>) => {
    const timestamp = new Date().toISOString();
    const newEnrollment: Enrollment = { ...e, id: Math.random().toString(36).substring(2, 9), timestamp };
    setEnrollments(prev => [newEnrollment, ...prev]);
    addNotification({
      title: 'Action Required: Enrollment Logged',
      message: `Student ${e.studentName} (${e.studentEmail}) has registered for the ${e.type}: ${e.itemName}. Check catalog availability.`,
      type: 'success',
      targetRole: UserRole.ADMIN
    });
  };

  const addHostelAnnouncement = (ann: HostelAnnouncement) => setHostelAnnouncements(prev => [ann, ...prev]);

  const updateTopic = (topic: ClassroomTopic) => {
    setTopics(prev => {
      const idx = prev.findIndex(t => t.subject === topic.subject);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = topic;
        return next;
      }
      return [...prev, topic];
    });
    addNotification({ title: 'Curriculum Update', message: `New topic for ${topic.subject}: ${topic.topicName}`, type: 'info', targetRole: UserRole.STUDENT });
  };

  const submitFeedback = async (fb: Omit<StudentFeedback, 'studentId' | 'timestamp' | 'id'>) => {
    if (!currentUser) {
      notify('You must be logged in to submit feedback.', 'error');
      return;
    }
    try {
      const feedbackCollection = collection(db, 'feedback');
      const newFeedback = {
        ...fb,
        studentId: currentUser.id,
        timestamp: serverTimestamp()
      };
      const docRef = await addDoc(feedbackCollection, newFeedback);
      
      // Only add to local state if the user is a student
      if(currentUser.role === UserRole.STUDENT) {
        setFeedbacks(prev => [...prev, { ...newFeedback, id: docRef.id, timestamp: new Date().toISOString() }]);
      }

      addNotification({ title: 'Student Review', message: `Sentiment for ${fb.subject}: ${fb.status}`, type: 'warning', targetRole: UserRole.EDUCATOR });
      notify('Feedback submitted successfully!', 'success');
    } catch (error) {
      console.error("Error submitting feedback:", error);
      notify('Failed to submit feedback.', 'error');
    }
  };

  const addQuestion = (q: AnonymousQuestion) => {
    setQuestions(prev => [q, ...prev]);
    addNotification({ title: 'Anonymous Query', message: `Query on ${q.subject}`, type: 'info', targetRole: UserRole.EDUCATOR });
  };

  const toggleQuestionPriority = (id: string) => {
    setQuestions(prev => prev.map(q => q.id === id ? { ...q, priority: q.priority === 'high' ? 'normal' : 'high' } : q));
  };

  const addMeeting = (meeting: Meeting) => {
    setMeetings(prev => [meeting, ...prev]);
    addNotification({ title: 'Meeting Scheduled', message: `${meeting.title} on ${meeting.date}`, type: 'meeting', targetRole: meeting.type === 'Student' ? UserRole.STUDENT : UserRole.EDUCATOR });
  };

  const approveOfficeHour = (id: string) => {
    const slotToApprove = officeHourSlots.find(s => s.id === id);
    if (!slotToApprove) return;

    setOfficeHourSlots(prev => prev.map(s => s.id === id ? { ...s, status: 'booked' } : s));

    if (slotToApprove.studentName) {
      const randomCode = Math.random().toString(36).substring(2, 11);
      const meetLink = `https://meet.google.com/${randomCode.slice(0, 3)}-${randomCode.slice(3, 6)}-${randomCode.slice(6, 9)}`;

      addMeeting({
        id: Math.random().toString(36).substring(2, 9),
        title: `Mentorship: ${slotToApprove.studentName}`,
        date: '2026-01-10',
        time: slotToApprove.time.split(' - ')[0],
        type: 'Student',
        link: meetLink
      });

      addNotification({
        title: 'Mentorship Confirmed',
        message: `Prof. approved your session for ${slotToApprove.time}.`,
        type: 'meeting',
        targetRole: UserRole.STUDENT
      });

      notify(`Session Scheduled: Slot approved for ${slotToApprove.time}!`, 'info', UserRole.STUDENT);
      notify(`Slot ${slotToApprove.time} confirmed.`, 'success');
    }
  };

  return (
    <AppContext.Provider value={{
      currentUser, setCurrentUser, updateCurrentUser,
      currentRoute, setCurrentRoute,
      isCalendarOpen, setIsCalendarOpen,
      announcementTab, setAnnouncementTab,
      courses, addCourse,
      events, addEvent,
      enrollments, addEnrollment,
      hostelAnnouncements, addHostelAnnouncement,
      topics, updateTopic,
      feedbacks, submitFeedback,
      questions, addQuestion, toggleQuestionPriority,
      meetings, addMeeting,
      officeHourSlots, approveOfficeHour,
      notifications, addNotification, markNotificationsRead,
      toasts, notify, removeToast,
      logout
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};

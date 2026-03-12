import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiPlus, FiLogOut, FiMessageSquare } from 'react-icons/fi';
import moment from 'moment';
import api from '../services/api';

const Dashboard = () => {
  const [tickets, setTickets] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    if (!user) navigate('/login');
    else fetchTickets();
  }, [navigate]);

  const fetchTickets = async () => {
    try {
      const { data } = await api.get('/tickets');
      setTickets(data);
    } catch (error) {
      console.error('Failed to fetch tickets', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  const createTicket = async (e) => {
    e.preventDefault();
    try {
      // Auto categorize logic first
      let category = 'General';
      let priority = 'Medium';
      try {
          const aiResponse = await api.post('/ai/categorize', { title: newTitle, description: newDesc });
          category = aiResponse.data.category || 'General';
          priority = aiResponse.data.priority || 'Medium';
      } catch (err) {
          console.error("AI Categorization failed, using defaults");
      }

      await api.post('/tickets', { title: newTitle, description: newDesc, category, priority });
      setShowModal(false);
      setNewTitle('');
      setNewDesc('');
      fetchTickets();
    } catch (error) {
      console.error('Error creating ticket', error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-10 shadow-sm">
        <h1 className="text-2xl font-bold flex items-center gap-2 text-slate-800">
          <FiMessageSquare className="text-blue-600" /> Support Hub
        </h1>
        <div className="flex items-center gap-4">
          <span className="font-medium text-slate-600">Hi, {user?.name}</span>
          <button onClick={handleLogout} className="text-slate-500 hover:text-red-500 transition px-3 py-2 rounded-lg hover:bg-slate-100 flex items-center gap-2">
            <FiLogOut /> Logout
          </button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto py-8 px-4">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-slate-800">My Tickets</h2>
          <button 
            onClick={() => setShowModal(true)} 
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-medium shadow-md transition flex items-center gap-2"
          >
            <FiPlus size={20} /> New Ticket
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          {tickets.length === 0 ? (
            <div className="p-10 text-center text-slate-500">
              <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiMessageSquare size={32} className="text-slate-400" />
              </div>
              <p className="text-lg">No tickets found. Submit one if you need help!</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {tickets.map(ticket => (
                <li key={ticket._id} className="p-5 hover:bg-slate-50 transition cursor-pointer" onClick={() => navigate(`/ticket/${ticket._id}`)}>
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-lg text-slate-800">{ticket.title}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      ticket.status === 'Resolved' ? 'bg-green-100 text-green-700' :
                      ticket.status === 'In Progress' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {ticket.status}
                    </span>
                  </div>
                  <p className="text-slate-500 line-clamp-1 mb-3">{ticket.description}</p>
                  <div className="flex items-center gap-4 text-xs font-medium text-slate-400">
                    <span className="px-2 py-1 bg-slate-100 rounded-md">#{ticket._id.substring(ticket._id.length - 6)}</span>
                    <span className="px-2 py-1 bg-slate-100 rounded-md">{ticket.category}</span>
                    <span>{moment(ticket.createdAt).fromNow()}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>

      {/* New Ticket Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-xl font-bold text-slate-800">Submit New Ticket</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 text-2xl">&times;</button>
            </div>
            <form onSubmit={createTicket} className="p-6">
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 mb-1">Issue Summary</label>
                <input 
                  type="text" 
                  value={newTitle} 
                  onChange={(e) => setNewTitle(e.target.value)} 
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" 
                  placeholder="E.g., Cannot access my account"
                  required 
                />
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-700 mb-1">Detailed Description</label>
                <textarea 
                  value={newDesc} 
                  onChange={(e) => setNewDesc(e.target.value)} 
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none min-h-[120px]" 
                  placeholder="Please provide as much detail as possible..."
                  required 
                ></textarea>
                <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">✨ AI will automatically categorize and prioritize your ticket based on this description.</p>
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium shadow-md transition">Submit Ticket</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiLogOut, FiInbox, FiCpu } from 'react-icons/fi';
import moment from 'moment';
import api from '../services/api';

const AgentDashboard = () => {
  const [tickets, setTickets] = useState([]);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    if (!user || (user.role !== 'agent' && user.role !== 'admin')) {
      navigate('/login');
    } else {
      fetchTickets();
    }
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

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <nav className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex justify-between items-center sticky top-0 z-10 shadow-lg text-white">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <FiCpu className="text-teal-400" /> AI Agent Workspace
        </h1>
        <div className="flex items-center gap-4">
          <span className="font-medium text-slate-300">Agent: {user?.name}</span>
          <button onClick={handleLogout} className="text-slate-400 hover:text-red-400 transition px-3 py-2 rounded-lg hover:bg-slate-800 flex items-center gap-2">
            <FiLogOut /> Logout
          </button>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl w-full mx-auto py-8 px-4 flex gap-6">
        <div className="flex-1">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <FiInbox /> All Tickets
            </h2>
          </div>

          <div className="grid gap-4">
            {tickets.map(ticket => (
              <div 
                key={ticket._id} 
                className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition cursor-pointer flex gap-4 items-center"
                onClick={() => navigate(`/ticket/${ticket._id}`)}
              >
                  <div className={`p-4 rounded-lg flex items-center justify-center font-bold text-xl h-14 w-14
                    ${ticket.priority === 'Critical' ? 'bg-red-100 text-red-700' : 
                      ticket.priority === 'High' ? 'bg-orange-100 text-orange-700' : 
                      ticket.priority === 'Medium' ? 'bg-blue-100 text-blue-700' : 
                      'bg-slate-100 text-slate-700'}`}>
                    {ticket.priority[0].toUpperCase()}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="font-bold text-lg text-slate-800">{ticket.title}</h3>
                      <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider ${
                        ticket.status === 'Resolved' ? 'bg-green-100 text-green-700' :
                        ticket.status === 'Open' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {ticket.status}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-3 text-sm font-medium mt-2">
                       <span className="text-slate-500 bg-slate-100 px-2 py-0.5 rounded">Cat: {ticket.category}</span>
                       <span className="text-slate-500">By {ticket.user.name}</span>
                       <span className="text-slate-400">&bull; {moment(ticket.createdAt).fromNow()}</span>
                    </div>
                  </div>
              </div>
            ))}
            
            {tickets.length === 0 && (
              <div className="text-center p-10 bg-white rounded-xl border border-slate-200 text-slate-500">
                <FiInbox size={48} className="mx-auto mb-4 text-slate-300" />
                <p>No tickets in the queue. Great job!</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AgentDashboard;

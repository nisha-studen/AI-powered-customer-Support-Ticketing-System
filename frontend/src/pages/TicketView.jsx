import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiSend, FiCpu, FiCheckCircle } from 'react-icons/fi';
import moment from 'moment';
import api from '../services/api';

const TicketView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [reply, setReply] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    if (!user) navigate('/login');
    else fetchTicket();
  }, [id, navigate]);

  const fetchTicket = async () => {
    try {
      const { data } = await api.get(`/tickets/${id}`);
      setTicket(data);
    } catch (error) {
      console.error('Failed to fetch ticket', error);
      navigate(user.role === 'customer' ? '/dashboard' : '/agent-dashboard');
    }
  };

  const handleReply = async (e, isAiGenerated = false) => {
    if (e) e.preventDefault();
    if (!reply.trim()) return;

    try {
      await api.post(`/tickets/${id}/messages`, { content: reply, isAiGenerated });
      setReply('');
      fetchTicket();
    } catch (error) {
      console.error('Failed to send reply', error);
    }
  };

  const generateAiReply = async () => {
    setIsAiLoading(true);
    try {
      const ticketContext = { title: ticket.title, description: ticket.description };
      const previousMessages = ticket.messages.map(m => ({ role: m.senderRole, content: m.content }));
      
      const { data } = await api.post('/ai/generate-reply', { ticketContext, previousMessages });
      setReply(data.reply);
    } catch (error) {
      console.error('AI Reply failed', error);
      alert('AI Reply generation failed. Ensure API key is set.');
    } finally {
      setIsAiLoading(false);
    }
  };

  const updateStatus = async (status) => {
     try {
         await api.put(`/tickets/${id}`, { status });
         fetchTicket();
     } catch (err) {
         console.error('Failed to update status', err);
     }
  };

  if (!ticket) return <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500">Loading ticket...</div>;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <nav className="bg-white border-b border-slate-200 px-6 py-4 flex items-center gap-4 sticky top-0 z-10 shadow-sm">
        <button onClick={() => navigate(-1)} className="p-2 text-slate-500 hover:bg-slate-100 rounded-full transition">
          <FiArrowLeft size={20} />
        </button>
        <h1 className="text-xl font-bold flex-1 text-slate-800 line-clamp-1">{ticket.title}</h1>
        {user.role !== 'customer' && ticket.status !== 'Resolved' && (
           <button 
             onClick={() => updateStatus('Resolved')}
             className="px-4 py-2 bg-green-100 hover:bg-green-200 text-green-700 rounded-lg flex items-center gap-2 font-semibold transition"
           >
             <FiCheckCircle /> Mark Resolved
           </button>
        )}
      </nav>

      <main className="flex-1 max-w-4xl mx-auto w-full p-6 flex flex-col gap-6">
        
        {/* Ticket Details */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-[100px] -z-0"></div>
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-800 mb-2">{ticket.title}</h2>
                <div className="flex gap-2 text-sm">
                   <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded-md font-medium">#{ticket._id.slice(-6)}</span>
                   <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded-md font-medium">{ticket.category}</span>
                   <span className="px-2 py-1 bg-slate-50 text-slate-600 rounded-md font-medium">{ticket.priority} Priority</span>
                </div>
              </div>
              <span className={`px-3 py-1.5 rounded-lg text-sm font-bold uppercase tracking-wide
                ${ticket.status === 'Resolved' ? 'bg-green-100 text-green-700' : 
                  ticket.status === 'Closed' ? 'bg-slate-200 text-slate-700' :
                  'bg-yellow-100 text-yellow-700'
                }`}>
                {ticket.status}
              </span>
            </div>
            
            <div className="mt-6 pt-6 border-t border-slate-100">
               <div className="flex items-center gap-3 mb-3">
                 <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
                   {ticket.user.name.charAt(0)}
                 </div>
                 <div>
                   <p className="font-semibold text-sm text-slate-800">{ticket.user.name}</p>
                   <p className="text-xs text-slate-500">{moment(ticket.createdAt).format('MMM Do YYYY, h:mm a')}</p>
                 </div>
               </div>
               <p className="text-slate-700 whitespace-pre-wrap pl-11">{ticket.description}</p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 flex flex-col gap-4">
          {ticket.messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.senderRole === user.role ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-2xl p-4 ${
                  msg.senderRole === user.role 
                  ? 'bg-blue-600 text-white rounded-br-sm shadow-md' 
                  : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm shadow-sm'
                }`}>
                 <div className="flex justify-between items-center mb-1 gap-4 opacity-80 text-xs font-medium">
                   <div className="flex items-center gap-1">
                     {msg.senderRole === 'agent' && <FiCpu />}
                     {msg.senderRole === 'customer' ? 'Customer' : 'Support Agent'}
                     {msg.isAiGenerated && <span className="ml-1 px-1.5 py-0.5 bg-white/20 rounded text-[10px]">AI Drafted</span>}
                   </div>
                   <span>{moment(msg.createdAt).fromNow()}</span>
                 </div>
                 <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Reply Box */}
        {ticket.status !== 'Closed' && (
          <div className="bg-white p-4 rounded-2xl shadow-lg border border-slate-200 mt-auto sticky bottom-6">
            <form onSubmit={(e) => handleReply(e, false)}>
              <div className="relative">
                <textarea 
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder={`Reply as ${user.role}...`}
                  className="w-full pl-4 pr-16 py-3 min-h-[100px] border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none bg-slate-50 focus:bg-white transition"
                ></textarea>
                
                <div className="absolute right-3 bottom-4 flex items-center gap-2">
                   {user.role !== 'customer' && (
                     <button 
                       type="button" 
                       onClick={generateAiReply}
                       disabled={isAiLoading}
                       className="p-2.5 bg-teal-50 text-teal-600 hover:bg-teal-100 rounded-full transition disabled:opacity-50 flex items-center justify-center group relative shadow-sm"
                     >
                       {isAiLoading ? (
                           <div className="w-5 h-5 border-2 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
                       ) : (
                           <FiCpu size={18} />
                       )}
                       <span className="absolute bottom-full mb-2 right-0 whitespace-nowrap bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition">Generate AI Reply</span>
                     </button>
                   )}
                   <button 
                     type="submit" 
                     className="p-2.5 bg-blue-600 text-white hover:bg-blue-700 rounded-full transition shadow-md flex items-center justify-center disabled:opacity-50"
                     disabled={!reply.trim()}
                   >
                     <FiSend size={18} />
                   </button>
                </div>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
};

export default TicketView;

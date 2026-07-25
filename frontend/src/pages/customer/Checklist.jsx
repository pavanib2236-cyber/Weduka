import { useState, useEffect } from 'react';
import { getAllChecklists, createChecklist, updateChecklist, deleteChecklist } from '../../services/checklistService';
import { getAllWeddings } from '../../services/weddingService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

export default function Checklist() {
  const [tasks, setTasks] = useState([]);
  const [weddings, setWeddings] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [newTask, setNewTask] = useState('');
  const [selectedWeddingId, setSelectedWeddingId] = useState('');

  useEffect(() => {
    Promise.all([getAllChecklists(), getAllWeddings()])
      .then(([tRes, wRes]) => {
        setTasks(tRes.data);
        setWeddings(wRes.data);
        if (wRes.data.length > 0) setSelectedWeddingId(wRes.data[0].id);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleToggle = async (task) => {
    try {
      await updateChecklist(task.id, { ...task, completed: !task.completed });
      setTasks(tasks.map(t => t.id === task.id ? { ...t, completed: !t.completed } : t));
    } catch (err) {
      console.error('Failed to update task', err);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newTask.trim() || !selectedWeddingId) return;
    try {
      const res = await createChecklist({
        taskName: newTask,
        completed: false,
        wedding: { id: selectedWeddingId }
      });
      setTasks([...tasks, res.data]);
      setNewTask('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteChecklist(id);
      setTasks(tasks.filter(t => t.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <LoadingSpinner />;

  const filteredTasks = tasks.filter(t => t.wedding?.id == selectedWeddingId);
  const completedCount = filteredTasks.filter(t => t.completed).length;
  const totalCount = filteredTasks.length;
  const progress = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  return (
    <div className="max-w-4xl mx-auto pb-12 px-4 animate-fade-in">
      {/* Header Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-rose-50 via-white to-orange-50 rounded-[2rem] p-8 md:p-10 mb-8 shadow-sm border border-rose-100">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-4xl md:text-5xl font-display text-gray-900 mb-3 tracking-tight">Master Checklist</h1>
            <p className="text-gray-600 text-lg">Stay on top of every detail for your magical day.</p>
          </div>
          
          {weddings.length > 0 && (
            <div className="relative w-full md:w-72">
              <select 
                className="w-full appearance-none bg-white/60 backdrop-blur-md border border-white/80 rounded-2xl px-5 py-3.5 pr-12 focus:outline-none focus:ring-4 focus:ring-rose-200/50 shadow-[0_4px_20px_rgb(0,0,0,0.03)] text-gray-800 font-medium cursor-pointer transition-all hover:bg-white/80"
                value={selectedWeddingId} 
                onChange={e => setSelectedWeddingId(e.target.value)}
              >
                {weddings.map(w => <option key={w.id} value={w.id}>{w.title}</option>)}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-5 text-gray-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 9l4-4 4 4m0 6l-4 4-4-4" /></svg>
              </div>
            </div>
          )}
        </div>
        {/* Decorative background elements */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-gradient-to-br from-rose-200/40 to-orange-200/40 blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-48 h-48 rounded-full bg-gradient-to-tr from-rose-200/40 to-pink-200/40 blur-2xl pointer-events-none"></div>
      </div>

      {weddings.length === 0 ? (
        <EmptyState 
          title="No Weddings Found"
          description="You need to create a wedding first before managing a checklist."
          icon={<Sparkles size={48} className="text-rose-200" />}
        />
      ) : (
        <div className="bg-white rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100/50 overflow-hidden backdrop-blur-xl">
          
          {/* Progress Header */}
          <div className="bg-gray-50/50 p-8 md:p-10 border-b border-gray-100">
            <div className="flex justify-between items-end mb-6">
              <div>
                <h3 className="text-xs font-bold tracking-[0.2em] text-rose-500 uppercase mb-2">Planning Progress</h3>
                <div className="text-4xl font-display text-gray-900">
                  {completedCount} <span className="text-2xl text-gray-400 font-sans font-light">/ {totalCount} Tasks</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-3xl font-bold text-rose-500 drop-shadow-sm">{progress}%</span>
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden shadow-inner p-0.5">
              <div 
                className="bg-gradient-to-r from-rose-400 to-rose-600 h-full rounded-full transition-all duration-1000 ease-out relative shadow-[0_0_15px_rgba(244,63,94,0.4)]"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute inset-0 bg-white/20 animate-[pulse_2s_ease-in-out_infinite]"></div>
              </div>
            </div>
          </div>

          {/* Add Task Input */}
          <div className="p-8 border-b border-gray-50 bg-white">
            <form onSubmit={handleAdd} className="relative group">
              <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none text-gray-400 group-focus-within:text-rose-500 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
              </div>
              <input
                type="text" 
                className="w-full bg-gray-50/50 border-2 border-gray-100 focus:bg-white focus:border-rose-300 rounded-2xl py-5 pl-16 pr-36 shadow-sm focus:outline-none focus:ring-4 focus:ring-rose-50 transition-all text-lg placeholder-gray-400 font-medium" 
                placeholder="What magical detail needs attention next?"
                value={newTask} 
                onChange={e => setNewTask(e.target.value)}
              />
              <button 
                type="submit" 
                disabled={!newTask.trim()}
                className="absolute right-3 top-3 bottom-3 bg-gradient-to-r from-gray-900 to-gray-800 hover:from-black hover:to-gray-900 text-white px-8 rounded-xl font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>Add Task</span>
              </button>
            </form>
          </div>

          {/* Task List */}
          <div className="p-4 md:p-6 bg-white">
            {filteredTasks.length === 0 ? (
              <div className="py-20 text-center px-4">
                <div className="w-24 h-24 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <span className="text-5xl"></span>
                </div>
                <h3 className="text-2xl font-display text-gray-900 mb-3">Your checklist is empty</h3>
                <p className="text-gray-500 max-w-md mx-auto text-lg">Add your first task above to start organizing the wedding of your dreams.</p>
              </div>
            ) : (
              <ul className="space-y-3">
                {filteredTasks.map(task => (
                  <li 
                    key={task.id} 
                    className={`group flex items-center p-5 hover:bg-rose-50/30 transition-all duration-300 rounded-2xl border border-transparent hover:border-rose-100 cursor-pointer ${task.completed ? 'bg-gray-50/50 hover:bg-gray-50' : 'hover:shadow-[0_4px_20px_rgb(0,0,0,0.02)]'}`}
                    onClick={() => handleToggle(task)}
                  >
                    {/* Custom Checkbox */}
                    <div className={`relative flex-shrink-0 w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-300 mr-5 ${
                      task.completed 
                        ? 'bg-rose-500 border-rose-500 scale-110 shadow-sm' 
                        : 'border-gray-300 bg-white group-hover:border-rose-400 group-hover:scale-105'
                    }`}>
                      <svg 
                        className={`w-4 h-4 text-white transition-all duration-300 ${task.completed ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`} 
                        fill="none" stroke="currentColor" viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    
                    {/* Task Name */}
                    <span className={`flex-1 text-xl transition-all duration-300 ${
                      task.completed ? 'text-gray-400 line-through decoration-rose-200 decoration-2' : 'text-gray-800 font-medium'
                    }`}>
                      {task.taskName}
                    </span>
                    
                    {/* Delete Action */}
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(task.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-500 transition-all duration-200 p-3 bg-white hover:bg-red-50 rounded-xl shadow-sm hover:shadow border border-gray-100 hover:border-red-100 ml-4 hover:-translate-y-0.5 active:translate-y-0"
                      title="Delete Task"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import axios from "axios";
import {
  LogOut,
  User,
  Plus,
  Minus,
  Edit2,
  Trash2,
  Calendar,
  Tag,
  Search,
  Filter,
  IndianRupee,
  FileText,
  UserCheck,
  TrendingUp,
  TrendingDown,
  X,
  Download,
  CheckCircle,
  Image,
} from "lucide-react";

export default function Dashboard() {
  const { user, logout, updateProfile } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("expense");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

  // Edit State
  const [editingId, setEditingId] = useState(null);
  const [deletingTransactionId, setDeletingTransactionId] = useState(null);

  // Filters & Search
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [timeframe, setTimeframe] = useState("Monthly"); // Weekly, Monthly, Yearly, All

  // Profile Update State
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [newUsername, setNewUsername] = useState(user?.username || "");
  const [newProfilePhoto, setNewProfilePhoto] = useState(user?.profilePhoto || "");
  const [newPassword, setNewPassword] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [profileMessage, setProfileMessage] = useState("");

  // Receipt Modal States
  const [activeReceipt, setActiveReceipt] = useState(null);
  const [activeSummaryReceipt, setActiveSummaryReceipt] = useState(null);

  const categories = [
    "Food",
    "Bills",
    "Salary",
    "Leisure",
    "Investment",
    "Shopping",
    "Health",
    "Travel",
    "Utilities",
    "Others",
  ];

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await axios.get("http://localhost:3001/api/transactions");
      setTransactions(res.data);
    } catch (err) {
      console.error("Error fetching transactions:", err);
    }
  };

  const handleProfilePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("avatar", file);

    try {
      const res = await axios.post("http://localhost:3001/api/auth/upload-avatar", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      setNewProfilePhoto(res.data.url);
      setProfileMessage("Image uploaded successfully.");
    } catch (err) {
      console.error("Error uploading photo:", err);
      setProfileMessage("Image upload failed.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description || !amount) return;

    const payload = {
      description,
      amount: Number(amount),
      type,
      category,
      date: new Date(date),
    };

    try {
      let updatedTransactions;
      if (editingId) {
        const res = await axios.put(`http://localhost:3001/api/transactions/${editingId}`, payload);
        updatedTransactions = transactions.map((t) => (t._id === editingId ? res.data : t));
        setEditingId(null);
      } else {
        const res = await axios.post("http://localhost:3001/api/transactions", payload);
        updatedTransactions = [res.data, ...transactions];
      }
      setTransactions(updatedTransactions);

      // Reset inputs
      setDescription("");
      setAmount("");
      setType("expense");
      setCategory("Food");
      setDate(new Date().toISOString().split("T")[0]);
    } catch (err) {
      console.error("Error saving transaction:", err);
    }
  };

  const startEdit = (t) => {
    setEditingId(t._id);
    setDescription(t.description);
    setAmount(t.amount);
    setType(t.type);
    setCategory(t.category);
    setDate(new Date(t.date).toISOString().split("T")[0]);
  };

  const deleteTransaction = (id) => {
    setDeletingTransactionId(id);
  };

  const confirmDelete = async () => {
    if (!deletingTransactionId) return;
    try {
      await axios.delete(`http://localhost:3001/api/transactions/${deletingTransactionId}`);
      setTransactions(transactions.filter((t) => t._id !== deletingTransactionId));
      setDeletingTransactionId(null);
    } catch (err) {
      console.error("Error deleting transaction:", err);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileMessage("");
    const res = await updateProfile({
      username: newUsername,
      profilePhoto: newProfilePhoto,
      password: newPassword || undefined,
      oldPassword: oldPassword || undefined,
    });
    if (res.success) {
      setProfileMessage("Profile updated successfully!");
      setNewPassword("");
      setOldPassword("");
      setTimeout(() => setShowProfileModal(false), 1500);
    } else {
      setProfileMessage(res.error);
    }
  };

  // Date filtering logic based on timeframe (Weekly, Monthly, Yearly, All)
  const filterByTimeframe = (txs) => {
    const now = new Date();
    return txs.filter((t) => {
      const txDate = new Date(t.date);
      if (timeframe === "Weekly") {
        // Last 7 days
        const diffTime = Math.abs(now - txDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= 7;
      } else if (timeframe === "Monthly") {
        // Same month & year
        return (
          txDate.getMonth() === now.getMonth() &&
          txDate.getFullYear() === now.getFullYear()
        );
      } else if (timeframe === "Yearly") {
        // Same year
        return txDate.getFullYear() === now.getFullYear();
      }
      return true;
    });
  };

  // Complete filtering pipeline (timeframe, category, search)
  const timeframeTransactions = filterByTimeframe(transactions);

  const filteredTransactions = timeframeTransactions.filter((t) => {
    const matchesCategory = selectedCategory === "All" || t.category === selectedCategory;
    const matchesSearch = t.description.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Totals calculations based on filtered transactions
  const totals = filteredTransactions.reduce(
    (acc, cur) => {
      if (cur.type === "income") {
        acc.income += cur.amount;
        acc.balance += cur.amount;
      } else {
        acc.expenses += cur.amount;
        acc.balance -= cur.amount;
      }
      return acc;
    },
    { balance: 0, income: 0, expenses: 0 }
  );

  // Grouped by Category for summary receipts
  const categorySummary = timeframeTransactions.reduce((acc, cur) => {
    if (!acc[cur.category]) {
      acc[cur.category] = { income: 0, expense: 0 };
    }
    if (cur.type === "income") {
      acc[cur.category].income += cur.amount;
    } else {
      acc[cur.category].expense += cur.amount;
    }
    return acc;
  }, {});

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <header className="flex flex-col sm:flex-row justify-between items-center mb-10 gap-4 clay-card-gradient shadow-clay-card rounded-3xl p-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              setNewUsername(user?.username || "");
              setNewProfilePhoto(user?.profilePhoto || "");
              setNewPassword("");
              setOldPassword("");
              setProfileMessage("");
              setShowProfileModal(true);
            }}
            className="relative h-14 w-14 rounded-2xl overflow-hidden bg-luxury-card shadow-clay-btn hover:scale-105 active:scale-95 transition-all duration-200"
          >
            {user?.profilePhoto ? (
              <img src={user.profilePhoto} alt={user.username} className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full flex items-center justify-center bg-gradient-to-tr from-luxury-accent to-luxury-accentLight text-luxury-dark font-bold text-xl">
                {user?.username?.charAt(0).toUpperCase()}
              </div>
            )}
          </button>
          <div>
            <h2 className="text-xl font-extrabold text-white flex items-center gap-1.5">
              Welcome, {user?.username}
              <UserCheck size={16} className="text-luxury-accentLight" />
            </h2>
            <p className="text-xs text-slate-400">Luxury Wealth Vault Manager</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 justify-center">
          {/* Timeframe Selector */}
          <div className="flex bg-luxury-dark/60 shadow-clay-input p-1.5 rounded-2xl">
            {["Weekly", "Monthly", "Yearly", "All"].map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-4 py-1.5 text-xs font-bold rounded-xl transition-all duration-200 ${
                  timeframe === tf
                    ? "bg-gradient-to-tr from-luxury-accent to-luxury-accentLight text-luxury-dark shadow-clay-btn"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          {/* Timeframe Summary Receipt Button */}
          {timeframe !== "All" && (
            <button
              onClick={() => setActiveSummaryReceipt(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-luxury-card border border-luxury-gold/20 text-luxury-gold hover:bg-luxury-gold/10 active:scale-95 transition-all duration-200 text-xs font-bold shadow-clay-btn"
            >
              <FileText size={14} />
              Print {timeframe} Receipt
            </button>
          )}

          <button
            onClick={logout}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-luxury-rose/10 border border-luxury-rose/25 text-rose-300 hover:bg-luxury-rose/20 active:scale-95 transition-all duration-200 text-xs font-bold shadow-clay-btn"
          >
            <LogOut size={14} />
            Logout
          </button>
        </div>
      </header>

      {/* Metrics Section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {/* Balance Card */}
        <div className="clay-card-gradient shadow-clay-card rounded-3xl p-6 relative overflow-hidden flex items-center justify-between">
          <div className="z-10">
            <h4 className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-1">
              Net Capital Balance
            </h4>
            <h2 className={`text-3xl font-extrabold tracking-tight ${totals.balance >= 0 ? "text-white" : "text-rose-400"}`}>
              {totals.balance >= 0 ? `₹${totals.balance.toLocaleString()}` : `-₹${Math.abs(totals.balance).toLocaleString()}`}
            </h2>
          </div>
          <div className="h-12 w-12 rounded-2xl bg-luxury-card shadow-clay-btn flex items-center justify-center text-luxury-gold">
            <IndianRupee size={24} />
          </div>
        </div>

        {/* Income Card */}
        <div className="clay-card-gradient shadow-clay-card rounded-3xl p-6 relative overflow-hidden flex items-center justify-between">
          <div className="z-10">
            <h4 className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-1">
              Active Yield / Income
            </h4>
            <h2 className="text-3xl font-extrabold tracking-tight text-emerald-400">
              +₹{totals.income.toLocaleString()}
            </h2>
          </div>
          <div className="h-12 w-12 rounded-2xl bg-luxury-card shadow-clay-btn flex items-center justify-center text-emerald-500">
            <TrendingUp size={24} />
          </div>
        </div>

        {/* Expense Card */}
        <div className="clay-card-gradient shadow-clay-card rounded-3xl p-6 relative overflow-hidden flex items-center justify-between">
          <div className="z-10">
            <h4 className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-1">
              Operating Outflow / Expense
            </h4>
            <h2 className="text-3xl font-extrabold tracking-tight text-rose-400">
              -₹{totals.expenses.toLocaleString()}
            </h2>
          </div>
          <div className="h-12 w-12 rounded-2xl bg-luxury-card shadow-clay-btn flex items-center justify-center text-rose-500">
            <TrendingDown size={24} />
          </div>
        </div>
      </section>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Form Column */}
        <div className="lg:col-span-4 space-y-6">
          <div className="clay-card-gradient shadow-clay-card rounded-3xl p-6">
            <h3 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-luxury-gold/20 text-luxury-gold text-sm">
                {editingId ? "✎" : "＋"}
              </span>
              {editingId ? "Revise Transaction" : "Deposit / Spend"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Type Switcher */}
              <div className="flex bg-luxury-dark/60 shadow-clay-input p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setType("expense")}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all duration-200 ${
                    type === "expense"
                      ? "bg-luxury-rose text-white shadow-clay-btn"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Expense
                </button>
                <button
                  type="button"
                  onClick={() => setType("income")}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all duration-200 ${
                    type === "income"
                      ? "bg-luxury-emerald text-white shadow-clay-btn"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Income
                </button>
              </div>

              {/* Description */}
              <div>
                <label className="text-xs text-slate-400 font-bold mb-1.5 block">Description</label>
                <input
                  type="text"
                  placeholder="e.g. Designer Apparel, Salary"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-luxury-dark/40 shadow-clay-input border-0 text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-luxury-accentLight text-sm"
                />
              </div>

              {/* Amount */}
              <div>
                <label className="text-xs text-slate-400 font-bold mb-1.5 block">Amount (₹)</label>
                <input
                  type="number"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  min="0.01"
                  step="any"
                  className="w-full px-4 py-2.5 rounded-xl bg-luxury-dark/40 shadow-clay-input border-0 text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-luxury-accentLight text-sm"
                />
              </div>

              {/* Category */}
              <div>
                <label className="text-xs text-slate-400 font-bold mb-1.5 block">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-luxury-dark/40 shadow-clay-input border-0 text-white focus:outline-none focus:ring-1 focus:ring-luxury-accentLight text-sm [&>option]:bg-luxury-card"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date */}
              <div>
                <label className="text-xs text-slate-400 font-bold mb-1.5 block">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-luxury-dark/40 shadow-clay-input border-0 text-white focus:outline-none focus:ring-1 focus:ring-luxury-accentLight text-sm"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setDescription("");
                      setAmount("");
                      setType("expense");
                      setCategory("Food");
                      setDate(new Date().toISOString().split("T")[0]);
                    }}
                    className="flex-1 py-3 px-4 rounded-xl bg-slate-800 text-white font-bold text-xs shadow-clay-btn active:scale-95 transition-all duration-200"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs shadow-clay-btn active:scale-95 transition-all duration-200 ${
                    type === "income" ? "clay-button-emerald text-white" : "clay-button-gold text-luxury-dark"
                  }`}
                >
                  {editingId ? "Save Changes" : "Log Capital"}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* List Column */}
        <div className="lg:col-span-8 space-y-6">
          <div className="clay-card-gradient shadow-clay-card rounded-3xl p-6">
            
            {/* Filter controls */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
              <h3 className="text-lg font-bold text-white self-start flex items-center gap-2">
                <FileText size={18} className="text-luxury-accentLight" />
                Ledger Logs
              </h3>

              <div className="flex flex-wrap w-full sm:w-auto items-center gap-3">
                {/* Search */}
                <div className="relative flex-1 sm:flex-initial">
                  <Search size={14} className="absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search ledger..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9 pr-4 py-2 w-full sm:w-44 rounded-xl bg-luxury-dark/40 shadow-clay-input border-0 text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-luxury-accentLight text-xs"
                  />
                </div>

                {/* Category Filter */}
                <div className="relative">
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="pl-3 pr-8 py-2 rounded-xl bg-luxury-dark/40 shadow-clay-input border-0 text-white focus:outline-none focus:ring-1 focus:ring-luxury-accentLight text-xs appearance-none [&>option]:bg-luxury-card"
                  >
                    <option value="All">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <Filter size={12} className="absolute right-3.5 top-3 text-slate-400 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* List */}
            {filteredTransactions.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-sm">
                No ledger records found matching selection.
              </div>
            ) : (
              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                {filteredTransactions.map((t) => (
                  <div
                    key={t._id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl bg-luxury-dark/40 border border-luxury-card hover:bg-luxury-card/30 transition-all duration-200 gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      {/* Visual indicator tag */}
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-bold shadow-clay-btn text-white text-xs ${
                          t.type === "income" ? "clay-button-emerald" : "clay-button-rose"
                        }`}
                      >
                        {t.type === "income" ? "+" : "-"}
                      </span>

                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-white truncate" title={t.description}>{t.description}</h4>
                        <div className="flex flex-wrap items-center gap-2 mt-1.5">
                          <span className="flex items-center gap-1 text-[10px] text-slate-400 font-semibold bg-luxury-dark/60 px-2 py-0.5 rounded-md">
                            <Tag size={10} />
                            {t.category}
                          </span>
                          <span className="flex items-center gap-1 text-[10px] text-slate-400 font-semibold bg-luxury-dark/60 px-2 py-0.5 rounded-md">
                            <Calendar size={10} />
                            {new Date(t.date).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 border-t border-luxury-card/20 sm:border-0 pt-3 sm:pt-0">
                      <span className={`text-base font-extrabold ${t.type === "income" ? "text-emerald-400" : "text-rose-400"}`}>
                        {t.type === "income" ? "+" : "-"}₹{t.amount.toLocaleString()}
                      </span>

                      <div className="flex items-center gap-1">
                        {/* Receipt Button */}
                        <button
                          onClick={() => setActiveReceipt(t)}
                          title="View Receipt"
                          className="p-2 rounded-lg bg-luxury-dark/60 hover:bg-luxury-gold/20 hover:text-luxury-gold text-slate-400 transition-colors duration-200"
                        >
                          <FileText size={14} />
                        </button>

                        {/* Edit Button */}
                        <button
                          onClick={() => startEdit(t)}
                          title="Edit"
                          className="p-2 rounded-lg bg-luxury-dark/60 hover:bg-luxury-gold/20 hover:text-luxury-gold text-slate-400 transition-colors duration-200"
                        >
                          <Edit2 size={14} />
                        </button>

                        {/* Delete Button */}
                        <button
                          onClick={() => deleteTransaction(t._id)}
                          title="Delete"
                          className="p-2 rounded-lg bg-luxury-dark/60 hover:bg-luxury-rose/20 hover:text-rose-400 text-slate-400 transition-colors duration-200"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* PROFILE UPDATE MODAL */}
      {showProfileModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50 p-4">
          <div className="w-full max-w-md clay-card-gradient shadow-clay-card rounded-3xl p-6 border border-white/10 relative">
            <button
              onClick={() => setShowProfileModal(false)}
              className="absolute right-4 top-4 p-2 text-slate-400 hover:text-white rounded-lg transition-colors"
            >
              <X size={18} />
            </button>

            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <User size={18} className="text-luxury-accentLight" />
              Modify Profile credentials
            </h3>

            {profileMessage && (
              <div className="mb-4 p-3 text-xs rounded-xl bg-luxury-card border border-luxury-gold/25 text-slate-200 shadow-inner flex items-center gap-2">
                <CheckCircle size={14} className="text-luxury-gold" />
                {profileMessage}
              </div>
            )}

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label className="text-xs text-slate-400 font-bold mb-1.5 block">Username</label>
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-luxury-dark/40 shadow-clay-input border-0 text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-luxury-accentLight text-sm"
                />
              </div>

              {/* Local Photo Upload in Profile Modal */}
              <div className="relative flex flex-col gap-1">
                <label className="text-xs text-slate-400 font-bold mb-1">Update Profile Photo</label>
                <div className="relative">
                  <Image size={18} className="absolute left-4 top-3 text-slate-400" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleProfilePhotoUpload}
                    className="w-full pl-12 pr-4 py-2 rounded-xl bg-luxury-dark/40 shadow-clay-input border-0 text-slate-400 focus:outline-none focus:ring-1 focus:ring-luxury-accentLight text-sm file:mr-4 file:py-1 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-luxury-gold file:text-luxury-dark file:shadow-clay-btn hover:file:opacity-90 file:cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 font-bold mb-1.5 block">Current Password (Required only to verify password change)</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-luxury-dark/40 shadow-clay-input border-0 text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-luxury-accentLight text-sm"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 font-bold mb-1.5 block">New Password (leave blank to keep current)</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-luxury-dark/40 shadow-clay-input border-0 text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-luxury-accentLight text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl clay-button-gold text-luxury-dark font-bold text-xs shadow-clay-btn active:scale-95 transition-all duration-200"
              >
                Save Profile
              </button>
            </form>
          </div>
        </div>
      )}

      {/* SINGLE TRANSACTION RECEIPT MODAL */}
      {activeReceipt && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50 p-4">
          <div className="w-full max-w-sm bg-white text-slate-900 rounded-3xl p-6 border shadow-2xl relative font-mono text-xs">
            <button
              onClick={() => setActiveReceipt(null)}
              className="absolute right-4 top-4 p-2 text-slate-400 hover:text-slate-900 rounded-lg transition-colors no-print"
            >
              <X size={18} />
            </button>

            {/* Receipt Header */}
            <div className="text-center border-b border-dashed border-slate-300 pb-4 mb-4">
              <h3 className="text-base font-bold tracking-widest text-slate-800">AURA WEALTH VAULT</h3>
              <p className="text-[10px] text-slate-500 mt-1">Transaction Voucher Receipt</p>
            </div>

            {/* Receipt Body */}
            <div className="space-y-3 mb-6">
              <div className="flex justify-between">
                <span className="text-slate-500">USER:</span>
                <span className="font-bold text-slate-800">{user?.username}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">TX ID:</span>
                <span className="text-slate-800">{activeReceipt._id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">DATE:</span>
                <span className="text-slate-800">{new Date(activeReceipt.date).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">CATEGORY:</span>
                <span className="font-bold text-slate-800">{activeReceipt.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">TYPE:</span>
                <span className={`font-bold ${activeReceipt.type === "income" ? "text-emerald-600" : "text-rose-600"}`}>
                  {activeReceipt.type.toUpperCase()}
                </span>
              </div>
              <div className="flex justify-between border-t border-dashed border-slate-300 pt-3">
                <span className="text-slate-500">DESCRIPTION:</span>
                <span className="text-slate-800">{activeReceipt.description}</span>
              </div>
              <div className="flex justify-between text-sm font-bold border-t border-b border-double border-slate-900 py-2.5">
                <span>TOTAL AMOUNT:</span>
                <span>₹{activeReceipt.amount.toLocaleString()}</span>
              </div>
            </div>

            {/* Print trigger */}
            <div className="text-center no-print">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800 active:scale-95 transition-all text-[11px] shadow-lg"
              >
                <Download size={12} />
                Print Voucher
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TIMEFRAME SUMMARY RECEIPT MODAL */}
      {activeSummaryReceipt && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50 p-4">
          <div className="w-full max-w-md bg-white text-slate-900 rounded-3xl p-6 border shadow-2xl relative font-mono text-xs">
            <button
              onClick={() => setActiveSummaryReceipt(false)}
              className="absolute right-4 top-4 p-2 text-slate-400 hover:text-slate-900 rounded-lg transition-colors no-print"
            >
              <X size={18} />
            </button>

            {/* Header */}
            <div className="text-center border-b border-dashed border-slate-300 pb-4 mb-4">
              <h3 className="text-base font-bold tracking-widest text-slate-800">AURA WEALTH SUMMARY</h3>
              <p className="text-[10px] text-slate-500 mt-1">{timeframe.toUpperCase()} REPORT VOUCHER</p>
              <p className="text-[9px] text-slate-400 mt-0.5">Printed on: {new Date().toLocaleString()}</p>
            </div>

            {/* Summary Details */}
            <div className="space-y-2 mb-4">
              <div className="flex justify-between">
                <span className="text-slate-500">VAULT OWNER:</span>
                <span className="font-bold text-slate-800">{user?.username}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">PERIOD:</span>
                <span className="font-bold text-slate-800">{timeframe}</span>
              </div>
              <div className="flex justify-between border-t border-dashed border-slate-300 pt-2 text-emerald-600 font-bold">
                <span>TOTAL INCOME:</span>
                <span>+₹{totals.income.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-rose-600 font-bold">
                <span>TOTAL EXPENSES:</span>
                <span>-₹{totals.expenses.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm font-bold border-t border-b border-double border-slate-900 py-2">
                <span>NET BALANCE:</span>
                <span className={totals.balance >= 0 ? "text-slate-900" : "text-rose-600"}>
                  {totals.balance >= 0 ? `₹${totals.balance.toLocaleString()}` : `-₹${Math.abs(totals.balance).toLocaleString()}`}
                </span>
              </div>
            </div>

            {/* Category Summary breakdown */}
            <div className="mb-4">
              <h4 className="font-bold text-slate-800 border-b border-slate-200 pb-1 mb-2 uppercase">Category Breakdown</h4>
              <div className="space-y-1.5">
                {Object.keys(categorySummary).length === 0 ? (
                  <p className="text-slate-400 italic text-[10px]">No categories recorded.</p>
                ) : (
                  Object.entries(categorySummary).map(([cat, val]) => (
                    <div key={cat} className="flex justify-between text-[11px]">
                      <span className="text-slate-600 font-semibold">{cat}</span>
                      <span className="text-slate-800">
                        {val.income > 0 && <span className="text-emerald-600 font-semibold">In: +₹{val.income} </span>}
                        {val.expense > 0 && <span className="text-rose-600 font-semibold">Out: -₹{val.expense}</span>}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Transaction Logs */}
            <div className="mb-6">
              <h4 className="font-bold text-slate-800 border-b border-slate-200 pb-1 mb-2 uppercase">Ledger Entries</h4>
              <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                {timeframeTransactions.map((tx) => (
                  <div key={tx._id} className="flex justify-between text-[10px]">
                    <span className="text-slate-600 max-w-[200px] truncate">
                      {new Date(tx.date).toLocaleDateString()} - {tx.description}
                    </span>
                    <span className={`font-semibold ${tx.type === "income" ? "text-emerald-600" : "text-rose-600"}`}>
                      {tx.type === "income" ? "+" : "-"}₹{tx.amount}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Print button */}
            <div className="text-center no-print border-t border-dashed border-slate-300 pt-4">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800 active:scale-95 transition-all text-[11px] shadow-lg"
              >
                <Download size={12} />
                Print report Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingTransactionId && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50 p-4">
          <div className="w-full max-w-sm clay-card-gradient shadow-clay-card rounded-3xl p-6 border border-white/10 relative text-center">
            <h3 className="text-lg font-bold text-white mb-2">Remove Record?</h3>
            <p className="text-xs text-slate-400 mb-6">Are you sure you want to delete this transaction from the ledger? This action cannot be undone.</p>
            
            <div className="flex gap-4">
              <button
                onClick={() => setDeletingTransactionId(null)}
                className="flex-1 py-3 px-4 rounded-xl bg-slate-800 text-white font-bold text-xs shadow-clay-btn active:scale-95 transition-all duration-200"
              >
                No, Keep
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 py-3 px-4 rounded-xl clay-button-rose text-white font-bold text-xs shadow-clay-btn active:scale-95 transition-all duration-200"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

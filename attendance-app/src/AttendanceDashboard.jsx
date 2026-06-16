import React, { useState, useMemo, useEffect, useRef } from 'react';

const AttendanceDashboard = () => {
  const allMonths = useMemo(() => {
    const months = [];
    for (let y = 2023; y <= 2025; y++) {
      for (let m = 1; m <= 12; m++) {
        months.push(`${y}年${String(m).padStart(2, '0')}月`);
      }
    }
    return months;
  }, []);

  const [selectedMonth, setSelectedMonth] = useState('2024年02月');
  const [isExpanded, setIsExpanded] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  const monthScrollRef = useRef(null);

  useEffect(() => {
    if (monthScrollRef.current) {
      const activeBtn = monthScrollRef.current.querySelector('.active-month');
      if (activeBtn) {
        activeBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }
  }, []);

  const currentRecords = useMemo(() => {
    const year = parseInt(selectedMonth.substring(0, 4));
    const month = parseInt(selectedMonth.substring(5, 7));
    const daysInMonth = new Date(year, month, 0).getDate();
    const dayNames = ['日', '月', '火', '水', '木', '金', '土'];

    return Array.from({ length: daysInMonth }).map((_, index) => {
      const day = index + 1;
      const dateObj = new Date(year, month - 1, day);
      const dayOfWeekIndex = dateObj.getDay();
      const dayName = dayNames[dayOfWeekIndex];
      const isSaturday = dayOfWeekIndex === 6;
      const isSunday = dayOfWeekIndex === 0;

      return {
        id: day,
        date: `${year}/${String(month).padStart(2, '0')}/${String(day).padStart(2, '0')}(${dayName})`,
        workHours: isSunday || isSaturday ? '' : '08:14:59',
        clockIn: isSunday || isSaturday ? '' : '09:55:00',
        clockOut: isSunday || isSaturday ? '' : '19:05:00',
        deduction: isSunday || isSaturday ? '' : '01:00:00',
        weekdayLate: isSunday || isSaturday ? '' : '00:00:00',
        holidayWork: '00:00:00',
        holidayLate: '00:00:00',
        isSaturday,
        isSunday,
      };
    });
  }, [selectedMonth]);

  const totalItems = currentRecords.length;
  const totalPages = Math.ceil(totalItems / rowsPerPage);
  const indexOfLastRecord = currentPage * rowsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - rowsPerPage;
  
  const displayedRecords = isExpanded 
    ? currentRecords.slice(indexOfFirstRecord, indexOfLastRecord)
    : currentRecords.slice(0, 6); 

  const handleMonthClick = (month) => {
    setSelectedMonth(month);
    setCurrentPage(1);
    setIsExpanded(false); 
  };

  return (
    <div className="flex flex-col min-h-screen w-full bg-gray-50 font-sans text-gray-800">
      
      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      {/* HEADER */}
      <header className="bg-blue-600 text-white flex justify-between items-center px-6 py-4 shadow-md w-full shrink-0">
        <div className="text-xl font-bold tracking-wide">打刻管理システム</div>
        <button className="text-white hover:text-gray-200 text-2xl leading-none">&#9776;</button>
      </header>

      {/* BREADCRUMB */}
      <div className="bg-gray-600 text-white px-6 py-2 text-sm flex items-center w-full shrink-0">
        <span>勤怠管理</span>
        <span className="mx-2">&gt;</span>
        <span>稼働時間一覧</span>
        <span className="mx-2">&gt;</span>
        <span className="font-bold">打刻時間情報管理</span>
      </div>

      {/* MAIN CONTENT AREA */}
      <main className="flex-grow w-full p-4 md:p-8 flex justify-center items-start">
        <div className="w-full max-w-7xl bg-white shadow-md border border-gray-200 p-6 rounded-sm">
          
          <div className="flex justify-between items-end mb-6 border-b border-gray-200 pb-4">
            <h1 className="text-2xl font-bold text-gray-900">
              {selectedMonth}分 稼働時間集計 - 山田 太郎
            </h1>
            <a href="#" className="text-blue-600 hover:underline text-sm font-medium">
              打刻情報管理
            </a>
          </div>

          <div className="mb-6 w-full">
            <div className="font-bold text-gray-700 mb-2">集計年月選択</div>
            <div className="w-full overflow-x-auto hide-scrollbar border-b border-gray-200" ref={monthScrollRef}>
              <div className="flex space-x-2 w-max px-1">
                {allMonths.map((month) => {
                  const isSelected = selectedMonth === month;
                  return (
                    <button
                      key={month}
                      onClick={() => handleMonthClick(month)}
                      className={`px-4 py-2 text-sm transition-colors whitespace-nowrap ${
                        isSelected
                          ? 'text-gray-900 font-bold text-base border-b-4 border-blue-600 active-month'
                          : 'text-gray-500 hover:text-gray-800'
                      }`}
                    >
                      {month}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="w-full overflow-x-auto border border-gray-300 shadow-sm mb-4">
            <table className="w-full text-sm text-center border-collapse whitespace-nowrap min-w-[800px]">
              <thead>
                <tr className="bg-[#00A0E9] text-white">
                  <th className="p-3 border border-gray-300 font-normal">日付</th>
                  <th className="p-3 border border-gray-300 font-normal">稼働時間</th>
                  <th className="p-3 border border-gray-300 font-normal">出勤時間</th>
                  <th className="p-3 border border-gray-300 font-normal">退勤時間</th>
                  <th className="p-3 border border-gray-300 font-normal">控除時間</th>
                  <th className="p-3 border border-gray-300 font-normal">平日深夜稼働時間</th>
                  <th className="p-3 border border-gray-300 font-normal">休日稼働時間</th>
                  <th className="p-3 border border-gray-300 font-normal">休日深夜稼働時間</th>
                </tr>
              </thead>
              <tbody>
                {displayedRecords.map((record) => {
                  let rowTextColor = 'text-gray-700';
                  if (record.isSaturday) rowTextColor = 'text-blue-600';
                  if (record.isSunday) rowTextColor = 'text-red-500';

                  return (
                    <tr key={record.id} className={`border-b border-gray-200 hover:bg-gray-50 h-10 ${rowTextColor}`}>
                      <td className="px-3 border border-gray-200">{record.date}</td>
                      <td className="px-3 border border-gray-200">{record.workHours}</td>
                      <td className={`px-3 border border-gray-200 ${record.isSunday ? 'text-red-300' : ''}`}>{record.clockIn}</td>
                      <td className={`px-3 border border-gray-200 ${record.isSunday ? 'text-red-300' : ''}`}>{record.clockOut}</td>
                      <td className={`px-3 border border-gray-200 ${record.isSunday ? 'text-red-300' : ''}`}>{record.deduction}</td>
                      <td className={`px-3 border border-gray-200 ${record.isSunday ? 'text-red-300' : ''}`}>{record.weekdayLate}</td>
                      <td className={`px-3 border border-gray-200 ${record.isSunday ? 'text-red-300' : ''}`}>{record.holidayWork}</td>
                      <td className={`px-3 border border-gray-200 ${record.isSunday ? 'text-red-300' : ''}`}>{record.holidayLate}</td>
                    </tr>
                  );
                })}
                {!isExpanded && displayedRecords.length < 6 && Array.from({ length: 6 - displayedRecords.length }).map((_, i) => (
                  <tr key={`empty-${i}`} className="border-b border-gray-200 h-10">
                    <td className="border border-gray-200"></td><td className="border border-gray-200"></td>
                    <td className="border border-gray-200"></td><td className="border border-gray-200"></td>
                    <td className="border border-gray-200"></td><td className="border border-gray-200"></td>
                    <td className="border border-gray-200"></td><td className="border border-gray-200"></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* BOTTOM CONTROLS (Open Button or Pagination) */}
          <div className="w-full mt-4">
            {!isExpanded ? (
              <div className="flex justify-end">
                <button 
                  onClick={() => setIsExpanded(true)}
                  className="bg-blue-800 hover:bg-blue-900 text-white px-8 py-2 rounded shadow text-sm font-medium transition-colors"
                >
                  開く
                </button>
              </div>
            ) : (
              <div className="flex justify-end items-center text-sm text-gray-700 space-x-6">
                <div className="flex items-center space-x-2">
                  <span>1ページあたりの行数:</span>
                  <select 
                    className="border border-gray-300 rounded p-1 outline-none bg-white"
                    value={rowsPerPage}
                    onChange={(e) => {
                      setRowsPerPage(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                  >
                    <option value={10}>10行</option>
                    <option value={15}>15行</option>
                    <option value={31}>31行</option>
                  </select>
                </div>

                <div className="flex items-center space-x-4">
                  <button onClick={() => setCurrentPage(1)} disabled={currentPage === 1} className="text-gray-400 hover:text-gray-800 disabled:opacity-50 font-bold">|&lt;</button>
                  <button onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1} className="text-gray-400 hover:text-gray-800 disabled:opacity-50 font-bold">&lt;</button>
                  <span>{indexOfFirstRecord + 1}-{Math.min(indexOfLastRecord, totalItems)} 全{totalItems}件</span>
                  <button onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages} className="text-gray-400 hover:text-gray-800 disabled:opacity-50 font-bold">&gt;</button>
                  <button onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages} className="text-gray-400 hover:text-gray-800 disabled:opacity-50 font-bold">&gt;|</button>
                </div>
              </div>
            )}
          </div>

        </div>
      </main>

      {/* FOOTER */}
      <footer className="bg-gray-600 text-white text-center py-3 text-xs w-full shrink-0">
        Copyright © NAYUTA Corporation. All Rights Reserved.
      </footer>

    </div>
  );
};

export default AttendanceDashboard;
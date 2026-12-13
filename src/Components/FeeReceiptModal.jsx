import { Printer, X } from "lucide-react";

function SingleReceiptCopy({ copyLabel, student, payment }) {
  const totalFee = student.feeAmount || 55000;
  const paidAmount = payment?.amount ?? student.paidAmount ?? totalFee;
  const receiptNo =
    payment?.receiptId || `2026-27/10544-${student.id.replace(/\D/g, "") || "001"}`;
  const receiptDate = payment?.date || "05-Nov-2026";
  const receiptTime = payment?.time || "";
  const dueDate = payment?.dueDate || "22-May-2026";
  const particulars = payment?.particulars || "Tuition & Academic Fee";

  return (
    <div className="rounded border border-slate-300 bg-white p-4 text-slate-900">
      {/* Institute Header */}
      <div className="flex flex-col items-center justify-between gap-2 border-b-2 border-slate-800 pb-2.5 sm:flex-row sm:text-left text-center">
        <div className="flex items-center gap-2.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded border-2 border-rose-700 bg-rose-50 font-black text-rose-700">
            U
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-rose-700">
              Universal Group of Institutions
            </p>
            <p className="text-[9px] text-slate-600">
              Learn | Excel | Achieve
            </p>
          </div>
        </div>

        <div className="flex-1 sm:pl-3">
          <h4 className="text-sm font-extrabold uppercase tracking-wide text-slate-900 sm:text-base">
            Universal Institute of Engineering and Technology
          </h4>
          <p className="text-[10px] text-slate-600">
            Ambala Chandigarh Highway, Ballopur, Lalru, Tehil - DeraBassi, Pincode - 140501
          </p>
        </div>
      </div>

      {/* Copy Title */}
      <div className="border-b border-slate-400 bg-slate-100 py-1 text-center text-xs font-bold text-slate-900">
        Student Fees Receipt{" "}
        <span className="font-semibold text-slate-700">({copyLabel})</span>
      </div>

      {/* Student & Receipt Meta Grid */}
      <div className="grid grid-cols-1 gap-2 border-b border-slate-400 py-2 text-[11px] sm:grid-cols-2">
        <div className="space-y-0.5">
          <p>
            <span className="font-semibold text-slate-700">Student Name :</span>{" "}
            <span className="font-medium text-slate-950">{student.name}</span>
          </p>
          <p>
            <span className="font-semibold text-slate-700">Father Name :</span>{" "}
            <span className="font-medium text-slate-950">
              {student.fatherName || "—"}
            </span>
          </p>
          <p>
            <span className="font-semibold text-slate-700">Course :</span>{" "}
            <span className="font-medium text-slate-950">
              {student.subDepartment || student.department}
            </span>
          </p>
          <p>
            <span className="font-semibold text-slate-700">Semester :</span>{" "}
            <span className="font-medium text-slate-950">
              {student.sem || "6th Semester"}
            </span>
          </p>
          <p>
            <span className="font-semibold text-slate-700">Batch :</span>{" "}
            <span className="font-medium text-slate-950">
              {student.batch || "2023-2027"}
            </span>
          </p>
        </div>

        <div className="space-y-0.5 sm:border-l sm:border-slate-300 sm:pl-3">
          <p>
            <span className="font-semibold text-slate-700">Receipt No :</span>{" "}
            <span className="font-mono font-medium text-slate-950">
              {receiptNo}
            </span>
          </p>
          <p>
            <span className="font-semibold text-slate-700">Receipt Date :</span>{" "}
            <span className="font-medium text-slate-950">
              {receiptDate}
              {receiptTime ? ` (${receiptTime})` : ""}
            </span>
          </p>
          <p>
            <span className="font-semibold text-slate-700">Roll No :</span>{" "}
            <span className="font-mono font-medium text-slate-950">
              {student.id}
            </span>
          </p>
          <p>
            <span className="font-semibold text-slate-700">GR No :</span>{" "}
            <span className="font-mono font-medium text-slate-950">
              {student.grNo || `2023${student.id.replace(/\D/g, "") || "23009"}`}
            </span>
          </p>
          <p>
            <span className="font-semibold text-slate-700">Fee Status :</span>{" "}
            <span className="font-semibold text-slate-900">
              {student.feeStatus} (Total: ₹{Number(totalFee).toFixed(2)})
            </span>
          </p>
        </div>
      </div>

      {/* Particulars Table */}
      <table className="w-full border-collapse text-[11px]">
        <thead>
          <tr className="border-b border-slate-400 bg-slate-50 text-left">
            <th className="py-1 pr-2 font-bold text-slate-800">Particulars</th>
            <th className="py-1 px-2 text-center font-bold text-slate-800">
              Due Date
            </th>
            <th className="py-1 pl-2 text-right font-bold text-slate-800">
              Amount
            </th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-slate-300">
            <td className="py-1.5 pr-2 text-slate-900">{particulars}</td>
            <td className="py-1.5 px-2 text-center text-slate-800">
              {dueDate}
            </td>
            <td className="py-1.5 pl-2 text-right font-semibold text-slate-950">
              {Number(paidAmount).toFixed(2)}
            </td>
          </tr>
          <tr className="border-b border-slate-800 font-bold">
            <td colSpan="2" className="py-1 pr-2 text-right text-slate-900">
              Total :
            </td>
            <td className="py-1 pl-2 text-right text-slate-950">
              {Number(paidAmount).toFixed(2)}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Signatory & Terms */}
      <div className="pt-2 text-[10px] leading-snug text-slate-700">
        <div className="mb-1.5 flex items-end justify-between">
          <p className="font-semibold text-slate-800">
            • Cheques are subject to realisation
          </p>
          <p className="border-t border-slate-600 pt-0.5 text-[10px] font-bold uppercase text-slate-900">
            Authorised Signatory
          </p>
        </div>

        <p className="mb-1">
          <span className="font-bold text-slate-900">Note:</span> Duplicate copy
          of Fee receipt can be obtained against a payment of Rs. 100/-
        </p>
        <p>
          <span className="font-bold text-slate-900">Note:</span> Fee/Amount
          once deposited will neither be refunded nor adjusted under any
          circumstances. In case of cheque being dishonored a sum of Rs. 1000/-
          will be charged towards the bank processing charges.
        </p>
      </div>
    </div>
  );
}

export default function FeeReceiptModal({ student, payment, onClose }) {
  if (!student) return null;

  const activePayment =
    payment ||
    (Array.isArray(student.feePayments) && student.feePayments[0]) || {
      receiptId: `2026-27/10544-${student.id.replace(/\D/g, "") || "001"}`,
      amount:
        student.paidAmount ??
        (student.feeStatus === "Paid" ? student.feeAmount || 55000 : 0),
      date: "05-Nov-2026",
      time: "10:30 AM",
      particulars: "Registration / Academic Fee",
      dueDate: "22-May-2026",
    };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-5 overflow-y-auto">
      <div className="my-auto w-full max-w-3xl rounded-xl border border-slate-700 bg-slate-900 p-4 text-white shadow-2xl">
        {/* Top Action Bar */}
        <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-3 print:hidden">
          <div>
            <h3 className="text-base font-bold text-white">
              Fee Receipt — {student.name} ({student.id})
            </h3>
            <p className="text-xs text-slate-400">
              Student Copy & Admin Copy preview — Print ya PDF save karein
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <Printer className="h-3.5 w-3.5" />
              Print Receipt
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white"
              aria-label="Close Receipt"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Dual Copy Receipt Body */}
        <div className="max-h-[78vh] space-y-3 overflow-y-auto rounded-lg bg-slate-100 p-3 sm:p-4">
          <SingleReceiptCopy
            copyLabel="Student Copy"
            student={student}
            payment={activePayment}
          />

          <div className="border-t-2 border-dashed border-slate-500" />

          <SingleReceiptCopy
            copyLabel="Admin Copy"
            student={student}
            payment={activePayment}
          />
        </div>
      </div>
    </div>
  );
}
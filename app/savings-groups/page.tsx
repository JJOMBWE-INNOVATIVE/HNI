import { prisma } from "@/app/lib/prisma";

export default async function SavingsGroupsPage() {
  const groups = await prisma.savingsGroup.findMany({
    where: {
      isActive: true, // ✅ HIDE inactive groups
    },
    orderBy: { createdAt: "asc" },
    include: {
      _count: {
        select: { members: true },
      },
    },
  });

  async function deactivateGroup(id: string) {
    "use server";
    await prisma.savingsGroup.update({
      where: { id },
      data: { isActive: false },
    });
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Savings Groups</h1>

      <table className="w-full border-collapse border border-gray-700">
        <thead>
          <tr className="bg-gray-900">
            <th className="border p-2 text-left">Group Name</th>
            <th className="border p-2 text-center">Members</th>
            <th className="border p-2 text-center">Status</th>
            <th className="border p-2 text-center">Created</th>
            <th className="border p-2 text-center">Actions</th>
          </tr>
        </thead>

        <tbody>
          {groups.map((g) => (
            <tr key={g.id}>
              <td className="border p-2">{g.name}</td>
              <td className="border p-2 text-center">
                {g._count.members} / 20
              </td>
              <td className="border p-2 text-center">
                <span className="text-green-500">Active</span>
              </td>
              <td className="border p-2 text-center">
                {new Date(g.createdAt).toLocaleDateString()}
              </td>
              <td className="border p-2 text-center">
                <form action={deactivateGroup.bind(null, g.id)}>
                  <button
                    type="submit"
                    className="text-red-500 underline"
                  >
                    Deactivate
                  </button>
                </form>
              </td>
            </tr>
          ))}

          {groups.length === 0 && (
            <tr>
              <td colSpan={5} className="border p-4 text-center text-gray-500">
                No active savings groups.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <p className="text-xs text-gray-500 mt-4">
        Deactivation does not affect historical ledger data.
      </p>
    </div>
  );
}

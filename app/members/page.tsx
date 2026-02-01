import { prisma } from "@/app/lib/prisma";

export default async function MembersPage() {
  const groups = await prisma.savingsGroup.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    include: {
      members: {
        where: { isActive: true },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  async function deactivateMember(id: string) {
    "use server";
    await prisma.member.update({
      where: { id },
      data: { isActive: false },
    });
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-6">Members</h1>

      {groups.map((group) => (
        <div key={group.id} className="mb-10">
          <h2 className="text-lg font-semibold mb-2">{group.name}</h2>

          {group.members.length === 0 ? (
            <p className="text-sm text-gray-500">
              No active members in this group.
            </p>
          ) : (
            <table className="w-full border-collapse border border-gray-700">
              <thead>
                <tr className="bg-gray-900">
                  <th className="border p-2 text-left">Member ID</th>
                  <th className="border p-2 text-left">Name</th>
                  <th className="border p-2 text-center">Joined</th>
                  <th className="border p-2 text-center">Actions</th>
                </tr>
              </thead>

              <tbody>
                {group.members.map((m) => (
                  <tr key={m.id}>
                    <td className="border p-2">{m.memberNumber}</td>
                    <td className="border p-2">
                      {m.firstName} {m.lastName}
                    </td>
                    <td className="border p-2 text-center">
                      {new Date(m.createdAt).toLocaleDateString()}
                    </td>
                    <td className="border p-2 text-center">
                      <form action={deactivateMember.bind(null, m.id)}>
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
              </tbody>
            </table>
          )}
        </div>
      ))}
    </div>
  );
}

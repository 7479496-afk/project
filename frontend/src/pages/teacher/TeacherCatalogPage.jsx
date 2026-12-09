import { useEffect, useState } from 'react';
import AppShell from '../../components/AppShell';
import { useAuthStore } from '../../store/authStore';
import {
  createDiscipline,
  createGroup,
  deleteDiscipline,
  deleteGroup,
  getDisciplines,
  getGroups,
} from '../../api/teacherApi';
import { teacherNavItems } from './teacherNav';

export default function TeacherCatalogPage() {
  const token = useAuthStore((state) => state.token);

  const [groups, setGroups] = useState([]);
  const [disciplines, setDisciplines] = useState([]);
  const [groupName, setGroupName] = useState('');
  const [disciplineName, setDisciplineName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingGroup, setIsSavingGroup] = useState(false);
  const [isSavingDiscipline, setIsSavingDiscipline] = useState(false);
  const [deletingGroupId, setDeletingGroupId] = useState(null);
  const [deletingDisciplineId, setDeletingDisciplineId] = useState(null);

  async function loadCatalog() {
    setIsLoading(true);
    setError('');
    try {
      const [groupsData, disciplinesData] = await Promise.all([
        getGroups(token),
        getDisciplines(token),
      ]);
      setGroups(groupsData.groups || []);
      setDisciplines(disciplinesData.disciplines || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadCatalog();
  }, [token]);

  async function handleCreateGroup(event) {
    event.preventDefault();
    setIsSavingGroup(true);
    setError('');
    setSuccess('');

    try {
      await createGroup(token, groupName.trim());
      setGroupName('');
      setSuccess('Групу створено');
      await loadCatalog();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSavingGroup(false);
    }
  }

  async function handleCreateDiscipline(event) {
    event.preventDefault();
    setIsSavingDiscipline(true);
    setError('');
    setSuccess('');

    try {
      await createDiscipline(token, disciplineName.trim());
      setDisciplineName('');
      setSuccess('Дисципліну створено');
      await loadCatalog();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSavingDiscipline(false);
    }
  }

  async function handleDeleteGroup(group) {
    const confirmed = window.confirm(`Видалити групу "${group.name}"?`);
    if (!confirmed) return;

    setDeletingGroupId(group.id);
    setError('');
    setSuccess('');

    try {
      await deleteGroup(token, group.id);
      setSuccess('Групу видалено');
      await loadCatalog();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingGroupId(null);
    }
  }

  async function handleDeleteDiscipline(discipline) {
    const confirmed = window.confirm(
      `Видалити дисципліну "${discipline.name}"?`
    );
    if (!confirmed) return;

    setDeletingDisciplineId(discipline.id);
    setError('');
    setSuccess('');

    try {
      await deleteDiscipline(token, discipline.id);
      setSuccess('Дисципліну видалено');
      await loadCatalog();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingDisciplineId(null);
    }
  }

  return (
    <AppShell title="Панель викладача" navItems={teacherNavItems}>
      <section>
        <h1 className="text-2xl font-semibold text-ink">Групи і дисципліни</h1>
        <p className="mt-2 text-sm text-muted">
          Створюйте й видаляйте групи та дисципліни самі. Видалення можливе,
          якщо немає повʼязаних користувачів або занять.
        </p>

        {error ? (
          <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-danger">
            {error}
          </p>
        ) : null}
        {success ? (
          <p className="mt-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-success">
            {success}
          </p>
        ) : null}

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-line bg-white p-5">
            <h2 className="text-lg font-semibold text-ink">Групи</h2>
            <form onSubmit={handleCreateGroup} className="mt-4">
              <label className="block text-sm font-medium text-ink">
                Нова група
                <input
                  value={groupName}
                  onChange={(event) => setGroupName(event.target.value)}
                  required
                  placeholder="Наприклад, КН-21"
                  className="mt-2 w-full rounded-lg border border-line px-3 py-2.5 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
                />
              </label>
              <button
                type="submit"
                disabled={isSavingGroup}
                className="mt-3 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-dark disabled:opacity-60"
              >
                {isSavingGroup ? 'Створення...' : 'Додати групу'}
              </button>
            </form>

            <div className="mt-4 overflow-hidden rounded-xl border border-line">
              {isLoading ? (
                <p className="p-3 text-sm text-muted">Завантаження...</p>
              ) : groups.length === 0 ? (
                <p className="p-3 text-sm text-muted">Груп ще немає</p>
              ) : (
                <ul className="divide-y divide-line">
                  {groups.map((group) => (
                    <li
                      key={group.id}
                      className="flex items-center justify-between gap-3 px-3 py-2 text-sm text-ink"
                    >
                      <span>{group.name}</span>
                      <button
                        type="button"
                        onClick={() => handleDeleteGroup(group)}
                        disabled={deletingGroupId === group.id}
                        className="shrink-0 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-medium text-danger hover:bg-red-50 disabled:opacity-60"
                      >
                        {deletingGroupId === group.id
                          ? 'Видалення...'
                          : 'Видалити'}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-white p-5">
            <h2 className="text-lg font-semibold text-ink">Дисципліни</h2>
            <form onSubmit={handleCreateDiscipline} className="mt-4">
              <label className="block text-sm font-medium text-ink">
                Нова дисципліна
                <input
                  value={disciplineName}
                  onChange={(event) => setDisciplineName(event.target.value)}
                  required
                  placeholder="Наприклад, Програмування"
                  className="mt-2 w-full rounded-lg border border-line px-3 py-2.5 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
                />
              </label>
              <button
                type="submit"
                disabled={isSavingDiscipline}
                className="mt-3 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-dark disabled:opacity-60"
              >
                {isSavingDiscipline ? 'Створення...' : 'Додати дисципліну'}
              </button>
            </form>

            <div className="mt-4 overflow-hidden rounded-xl border border-line">
              {isLoading ? (
                <p className="p-3 text-sm text-muted">Завантаження...</p>
              ) : disciplines.length === 0 ? (
                <p className="p-3 text-sm text-muted">Дисциплін ще немає</p>
              ) : (
                <ul className="divide-y divide-line">
                  {disciplines.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 px-3 py-2 text-sm text-ink"
                    >
                      <span>{item.name}</span>
                      <button
                        type="button"
                        onClick={() => handleDeleteDiscipline(item)}
                        disabled={deletingDisciplineId === item.id}
                        className="shrink-0 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-medium text-danger hover:bg-red-50 disabled:opacity-60"
                      >
                        {deletingDisciplineId === item.id
                          ? 'Видалення...'
                          : 'Видалити'}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </section>
    </AppShell>
  );
}

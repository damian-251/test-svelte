import { derived, writable } from 'svelte/store';

/** @typedef {{ id: number, text: string, done: boolean }} Todo */

/** @type {import('svelte/store').Writable<Todo[]>} */
export const todos = writable([]);

export const pendingCount = derived(todos, ($todos) => $todos.filter((todo) => !todo.done).length);
export const completedCount = derived(todos, ($todos) => $todos.filter((todo) => todo.done).length);

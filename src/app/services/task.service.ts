import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { Task } from '../models/task.model';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private tasks: Task[] = [];
  private _storage: Storage | null = null;

  constructor(private storage: Storage) {}

  async init() {
    this._storage = await this.storage.create();
    await this.loadTasks();
  }

  private async loadTasks() {
    const savedTasks = await this._storage?.get('tasks');
    if (savedTasks) {
      this.tasks = savedTasks;
    } else {
      this.tasks = [];
      await this.saveTasks();
    }
  }

  private async saveTasks() {
    await this._storage?.set('tasks', this.tasks);
  }

  getTasks(): Task[] {
    return this.tasks;
  }

  getPendingTasks(): Task[] {
    return this.tasks.filter(task => !task.completed);
  }

  getCompletedTasks(): Task[] {
    return this.tasks.filter(task => task.completed);
  }

  async addTask(title: string, description?: string): Promise<Task> {
    const newTask: Task = {
      id: Date.now(),
      title,
      description,
      completed: false,
      createdAt: new Date()
    };
    this.tasks.push(newTask);
    await this.saveTasks();
    return newTask;
  }

  async updateTask(task: Task): Promise<void> {
    const index = this.tasks.findIndex(t => t.id === task.id);
    if (index !== -1) {
      this.tasks[index] = task;
      await this.saveTasks();
    }
  }

  async deleteTask(id: number): Promise<void> {
    this.tasks = this.tasks.filter(task => task.id !== id);
    await this.saveTasks();
  }

  async toggleComplete(id: number): Promise<void> {
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      task.completed = !task.completed;
      await this.saveTasks();
    }
  }
}
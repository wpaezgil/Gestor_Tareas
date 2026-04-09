import { Component, OnInit } from '@angular/core';
import { TaskService } from '../services/task.service';
import { Task } from '../models/task.model';
import { AlertController } from '@ionic/angular';

@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
})
export class HomePage implements OnInit {
  tasks: Task[] = [];
  filterType: string = 'all';

  totalTasks: number = 0;
  pendingTasks: number = 0;
  completedTasks: number = 0;

  constructor(
    private taskService: TaskService,
    private alertController: AlertController
  ) {}

  async ngOnInit() {
    await this.taskService.init();
    this.loadTasks();
    this.updateCounters();
  }

  loadTasks() {
    switch (this.filterType) {
      case 'pending':
        this.tasks = this.taskService.getPendingTasks();
        break;
      case 'completed':
        this.tasks = this.taskService.getCompletedTasks();
        break;
      default:
        this.tasks = this.taskService.getTasks();
    }
    this.updateCounters();
  }

  updateCounters() {
    this.totalTasks = this.taskService.getTasks().length;
    this.pendingTasks = this.taskService.getPendingTasks().length;
    this.completedTasks = this.taskService.getCompletedTasks().length;
  }

  changeFilter(type: any) {
    this.filterType = type;
    this.loadTasks();
  }

  async addTask() {
    const alert = await this.alertController.create({
      header: 'Nueva Tarea',
      inputs: [
        {
          name: 'title',
          type: 'text',
          placeholder: 'Título de la tarea',
          attributes: {
            required: true
          }
        },
        {
          name: 'description',
          type: 'textarea',
          placeholder: 'Descripción (opcional)'
        }
      ],
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Guardar',
          handler: async (data) => {
            if (data.title) {
              await this.taskService.addTask(data.title, data.description);
              this.loadTasks();
              return true;
            } else {
              const errorAlert = await this.alertController.create({
                header: 'Error',
                message: 'El título es obligatorio',
                buttons: ['OK']
              });
              await errorAlert.present();
              return false;
            }
          }
        }
      ]
    });
    await alert.present();
  }

  async editTask(task: Task) {
    const alert = await this.alertController.create({
      header: 'Editar Tarea',
      inputs: [
        {
          name: 'title',
          type: 'text',
          value: task.title,
          placeholder: 'Título de la tarea'
        },
        {
          name: 'description',
          type: 'textarea',
          value: task.description,
          placeholder: 'Descripción'
        }
      ],
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: async () => {
            const confirmAlert = await this.alertController.create({
              header: 'Confirmar',
              message: `¿Estás seguro de que quieres eliminar la tarea "${task.title}"?`,
              buttons: [
                {
                  text: 'Cancelar',
                  role: 'cancel'
                },
                {
                  text: 'Eliminar',
                  handler: async () => {
                    await this.taskService.deleteTask(task.id);
                    this.loadTasks();
                  }
                }
              ]
            });
            await confirmAlert.present();
          }
        },
        {
          text: 'Actualizar',
          handler: async (data) => {
            if (data.title) {
              task.title = data.title;
              task.description = data.description;
              await this.taskService.updateTask(task);
              this.loadTasks();
              return true;
            } else {
              const errorAlert = await this.alertController.create({
                header: 'Error',
                message: 'El título es obligatorio',
                buttons: ['OK']
              });
              await errorAlert.present();
              return false;
            }
          }
        }
      ]
    });
    await alert.present();
  }

  async deleteTask(id: number) {
    const alert = await this.alertController.create({
      header: 'Confirmar',
      message: '¿Estás seguro de que quieres eliminar esta tarea?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          handler: async () => {
            await this.taskService.deleteTask(id);
            this.loadTasks();
          }
        }
      ]
    });
    await alert.present();
  }

  async toggleComplete(id: number) {
    await this.taskService.toggleComplete(id);
    this.loadTasks();
  }
}
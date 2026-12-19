"""
Task Manager CLI
A small, persistent command-line application for managing tasks.
"""

import json
import os
import sys
from dataclasses import dataclass, asdict
from datetime import datetime
from typing import List, Optional


DATA_FILE = "tasks.json"
VALID_STATUSES = {"pending", "in-progress", "completed"}


@dataclass
class Task:
    id: int
    title: str
    description: str
    status: str
    created_at: str
    updated_at: str

    def to_dict(self) -> dict:
        return asdict(self)


class TaskManager:
    def __init__(self, filename: str = DATA_FILE):
        self.filename = filename
        self.tasks: List[Task] = []
        self.load()

    def load(self) -> None:
        if not os.path.exists(self.filename):
            self.tasks = []
            return

        try:
            with open(self.filename, "r", encoding="utf-8") as file:
                data = json.load(file)

            self.tasks = [Task(**item) for item in data]
        except json.JSONDecodeError:
            print("Error: The task file contains invalid JSON.")
            self.tasks = []
        except Exception as error:
            print(f"Error loading tasks: {error}")
            self.tasks = []

    def save(self) -> None:
        try:
            with open(self.filename, "w", encoding="utf-8") as file:
                json.dump(
                    [task.to_dict() for task in self.tasks],
                    file,
                    indent=4,
                    ensure_ascii=False,
                )
        except Exception as error:
            print(f"Error saving tasks: {error}")

    def generate_id(self) -> int:
        if not self.tasks:
            return 1
        return max(task.id for task in self.tasks) + 1

    def get_task(self, task_id: int) -> Optional[Task]:
        for task in self.tasks:
            if task.id == task_id:
                return task
        return None

    def add_task(self, title: str, description: str = "") -> Task:
        timestamp = datetime.now().isoformat(timespec="seconds")

        task = Task(
            id=self.generate_id(),
            title=title.strip(),
            description=description.strip(),
            status="pending",
            created_at=timestamp,
            updated_at=timestamp,
        )

        self.tasks.append(task)
        self.save()
        return task

    def update_task(
        self,
        task_id: int,
        title: Optional[str] = None,
        description: Optional[str] = None,
        status: Optional[str] = None,
    ) -> Optional[Task]:
        task = self.get_task(task_id)

        if task is None:
            return None

        if title is not None:
            task.title = title.strip()

        if description is not None:
            task.description = description.strip()

        if status is not None:
            if status not in VALID_STATUSES:
                raise ValueError(
                    f"Invalid status. Choose from: {', '.join(sorted(VALID_STATUSES))}"
                )
            task.status = status

        task.updated_at = datetime.now().isoformat(timespec="seconds")
        self.save()
        return task

    def delete_task(self, task_id: int) -> bool:
        task = self.get_task(task_id)

        if task is None:
            return False

        self.tasks.remove(task)
        self.save()
        return True

    def list_tasks(self, status: Optional[str] = None) -> List[Task]:
        if status is None:
            return sorted(self.tasks, key=lambda task: task.id)

        if status not in VALID_STATUSES:
            raise ValueError(
                f"Invalid status. Choose from: {', '.join(sorted(VALID_STATUSES))}"
            )

        return [
            task
            for task in sorted(self.tasks, key=lambda task: task.id)
            if task.status == status
        ]

    def statistics(self) -> dict:
        result = {
            "total": len(self.tasks),
            "pending": 0,
            "in-progress": 0,
            "completed": 0,
        }

        for task in self.tasks:
            if task.status in result:
                result[task.status] += 1

        return result


class TaskManagerCLI:
    def __init__(self):
        self.manager = TaskManager()

    def print_task(self, task: Task) -> None:
        print("-" * 60)
        print(f"ID:          {task.id}")
        print(f"Title:       {task.title}")
        print(f"Description: {task.description or 'N/A'}")
        print(f"Status:      {task.status}")
        print(f"Created:     {task.created_at}")
        print(f"Updated:     {task.updated_at}")
        print("-" * 60)

    def print_tasks(self, tasks: List[Task]) -> None:
        if not tasks:
            print("No tasks found.")
            return

        for task in tasks:
            self.print_task(task)

    def show_help(self) -> None:
        print(
            """
Task Manager Commands
---------------------
add <title> [description]
    Add a new task.

list [status]
    List all tasks or tasks with one status.
    Valid statuses: pending, in-progress, completed

show <id>
    Show one task.

update <id> [title] [description] [status]
    Update a task. Use empty quotes for unchanged fields.

delete <id>
    Delete a task.

stats
    Show task statistics.

help
    Show this help message.

exit
    Exit the application.
"""
        )

    def parse_update_arguments(self, arguments: List[str]) -> dict:
        if len(arguments) < 1:
            raise ValueError("Task ID is required.")

        task_id = int(arguments[0])
        title = arguments[1] if len(arguments) >= 2 and arguments[1] else None
        description = arguments[2] if len(arguments) >= 3 and arguments[2] else None
        status = arguments[3] if len(arguments) >= 4 and arguments[3] else None

        return {
            "task_id": task_id,
            "title": title,
            "description": description,
            "status": status,
        }

    def execute(self, command: str) -> bool:
        parts = command.strip().split(maxsplit=3)
        if not parts:
            return True

        action = parts[0].lower()
        arguments = parts[1:]

        try:
            if action == "exit" or action == "quit":
                print("Goodbye!")
                return False

            if action == "help":
                self.show_help()

            elif action == "add":
                if not arguments:
                    print("Usage: add <title> [description]")
                    return True

                add_parts = command.strip().split(maxsplit=2)
                title = add_parts[1] if len(add_parts) > 1 else ""
                description = add_parts[2] if len(add_parts) > 2 else ""

                task = self.manager.add_task(title, description)
                print(f"Added task #{task.id}: {task.title}")

            elif action == "list":
                status = arguments[0].lower() if arguments else None
                tasks = self.manager.list_tasks(status)
                self.print_tasks(tasks)

            elif action == "show":
                if not arguments:
                    print("Usage: show <id>")
                    return True

                task = self.manager.get_task(int(arguments[0]))
                if task is None:
                    print("Task not found.")
                else:
                    self.print_task(task)

            elif action == "update":
                if len(arguments) < 1:
                    print("Usage: update <id> [title] [description] [status]")
                    return True

                update_parts = command.strip().split(maxsplit=4)
                update_arguments = update_parts[1:]

                values = self.parse_update_arguments(update_arguments)
                task = self.manager.update_task(
                    values["task_id"],
                    title=values["title"],
                    description=values["description"],
                    status=values["status"],
                )

                if task is None:
                    print("Task not found.")
                else:
                    print(f"Updated task #{task.id}: {task.title}")

            elif action == "delete":
                if not arguments:
                    print("Usage: delete <id>")
                    return True

                task_id = int(arguments[0])
                if self.manager.delete_task(task_id):
                    print(f"Deleted task #{task_id}.")
                else:
                    print("Task not found.")

            elif action == "stats":
                statistics = self.manager.statistics()
                print("Task Statistics")
                print("-" * 30)
                print(f"Total:       {statistics['total']}")
                print(f"Pending:     {statistics['pending']}")
                print(f"In-progress: {statistics['in-progress']}")
                print(f"Completed:   {statistics['completed']}")

            else:
                print(f"Unknown command: {action}")
                print("Type 'help' to see available commands.")

        except ValueError as error:
            print(f"Error: {error}")
        except Exception as error:
            print(f"Unexpected error: {error}")

        return True

    def run(self) -> None:
        print("=" * 60)
        print("Task Manager")
        print("=" * 60)
        print("Type 'help' for commands or 'exit' to quit.")

        while True:
            try:
                command = input("\n> ")
                if not self.execute(command):
                    break
            except KeyboardInterrupt:
                print("\nUse 'exit' to quit.")
            except EOFError:
                print("\nGoodbye!")
                break


if __name__ == "__main__":
    cli = TaskManagerCLI()
    cli.run()
    
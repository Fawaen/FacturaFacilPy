import os
from fastapi_taskflow import TaskManager

os.makedirs("data", exist_ok=True)
task_manager = TaskManager(snapshot_db="data/tasks.db")

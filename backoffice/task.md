# Backoffice backend

Необходимо создать структуру проекта для бэкенда бэкофиса

`backoffice_users`
- id bigint
- name varchar
- login varchar
- password varchar
- apiKey varchar
- createdAt timestamp
- updatedAt timestamp
- role varchar MODER | ADMIN | SUPERUSER

TODO подумать куда записать permissions, в бд чтобы управляли динамично, либо статично на уровне кода 


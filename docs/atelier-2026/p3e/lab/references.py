def transformer(operation, sommets, faces):
    """Modifier le registre ou le sommet partagé, selon l'opération."""
    origine = sommets[0]
    if operation == "remplacer":
        sommets[0] = type(origine)(origine.x + 4)
    elif operation == "modifier":
        origine.x += 4

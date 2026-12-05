def transformer(operation, sommets, faces):
    premier = sommets[0]
    if operation == "modifier":
        premier.x = premier.x + 4
    else:
        # Modifier l'emplacement sans reconstruire la liste ni les faces.
        sommets[:1] = [type(premier)(premier.x + 4)]

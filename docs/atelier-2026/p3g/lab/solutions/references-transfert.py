def transformer(operation, sommets, faces):
    if operation == "modifier":
        sommets[0].x += 4
    else:
        # Le premier assemblage garde le lien initial.
        sommets[0] = type(sommets[0])(sommets[0].x + 4)
        faces[1][1] = sommets[0]

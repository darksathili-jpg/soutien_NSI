def transformer(operation, sommets, faces):
    ancien = sommets[0]
    if operation == "modifier":
        ancien.x += 4
    else:
        nouveau = type(ancien)(ancien.x + 4)
        sommets[0] = nouveau

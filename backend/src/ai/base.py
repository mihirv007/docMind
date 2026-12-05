from abc import ABC,abstractmethod

class APIlatform(ABC):
    @abstractmethod
    def chat(self,promt:str)->str:
        """sends a promt to the ai """
        pass

    
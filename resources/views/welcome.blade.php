<!DOCTYPE html>
<html>
    <head>
        @vite('resources/css/app.css')
    </head>
    <body>
        <div class="m-8 flex justify-between bg-background">
            <div class="ml-3 flex items-center gap-2 text-3xl font-extrabold">
                <h1>
                    Zed<span class="text-primary">O</span>ps
                </h1>
            </div>
            <div class="flex items-center gap-4">
                <x-button
                    variant="outline"
                    size="sm"
                    class="border-primary px-9 font-semibold"
                >
                    <p class="text-primary">Book a Demo</p>
                </x-button>
                <a href="{{ route('login') }}">
                    <x-button variant="default"  size="sm" class="mr-2 px-9 font-semibold">
                        Login
                    </x-button>
                </a>
            </div>
        </div>
     
    </body>
</html>